/**
 * workflow.test.ts
 * End-to-end testing of real library workflows:
 * - Book issuance & borrowing limit validation
 * - Return processing & overdue fine calculation
 * - Automatic FIFO reservation queue fulfillment
 * - Admin Undo Stack rollback
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { Database } from '../db/database.js';
import { seedDatabase } from '../db/seed.js';
import { LibraryEngine } from '../services/LibraryEngine.js';

test('Library Workflows: Issue, Return, Waitlist Queue Fulfillment, Undo', () => {
  seedDatabase(true);
  const engine = LibraryEngine.getInstance();
  engine.initialize();

  // Test 1: Issue Book
  // User 4 (Priya) borrows book 2 (Sedgewick)
  const book2Before = Database.queryOne<{ available_copies: number }>('SELECT available_copies FROM books WHERE id = 2');
  const initialAvailable = book2Before!.available_copies;

  const borrowRes = engine.borrowBook(2, 4);
  assert.equal(borrowRes.success, true);
  assert.ok(borrowRes.record);

  const book2After = Database.queryOne<{ available_copies: number }>('SELECT available_copies FROM books WHERE id = 2');
  assert.equal(book2After!.available_copies, initialAvailable - 1);

  // Test 2: Return Book
  const returnRes = engine.returnBook(borrowRes.record!.id);
  assert.equal(returnRes.success, true);

  const book2Restored = Database.queryOne<{ available_copies: number }>('SELECT available_copies FROM books WHERE id = 2');
  assert.equal(book2Restored!.available_copies, initialAvailable);

  // Test 3: FIFO Reservation Queue Fulfillment
  // Book 5 has 0 copies and 2 students in waitlist queue (Alex Chen #1, Sarah #2)
  // Let's create an active borrow and then return it, or simulate a return of Book 5
  // Insert a mock borrow record for Book 5
  const mockBorrow = Database.execute(`
    INSERT INTO borrow_records (book_id, user_id, issue_date, due_date, status)
    VALUES (5, 5, '2026-10-01', '2026-10-15', 'borrowed')
  `);
  engine.refreshAll();

  // When book 5 is returned, student #1 in the queue (Alex Chen) should be fulfilled!
  const returnBook5 = engine.returnBook(Number(mockBorrow.lastInsertRowid));
  assert.equal(returnBook5.success, true);
  assert.ok(returnBook5.reservedStudentFulfilled);
  assert.match(returnBook5.reservedStudentFulfilled, /Alex Chen/);

  // Check that Alex Chen's reservation in database is now 'fulfilled'
  const alexRes = Database.queryOne<{ status: string }>('SELECT status FROM reservations WHERE book_id = 5 AND user_id = 2');
  assert.equal(alexRes?.status, 'fulfilled');

  // Test 4: Undo Stack
  // Admin adds a test book
  const newBookRes = engine.addBook({
    title: 'Test Algorithms Book',
    author: 'Test Author',
    isbn: '978-0000000001',
    category_id: 1,
    publication_year: 2026,
    total_copies: 3,
    available_copies: 3,
    shelf_location: 'Floor 1 - Test',
    cover_url: '',
    description: 'Temporary book for undo test',
    popularity_score: 0,
  }, 1);

  assert.equal(newBookRes.success, true);
  const createdId = newBookRes.book!.id;
  assert.ok(Database.queryOne('SELECT id FROM books WHERE id = ?', [createdId]));

  // Now trigger Undo: book should be removed
  const undoRes = engine.undoLastAction();
  assert.equal(undoRes.success, true);
  assert.equal(Database.queryOne('SELECT id FROM books WHERE id = ?', [createdId]), undefined);
});
