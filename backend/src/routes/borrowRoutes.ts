/**
 * borrowRoutes.ts
 * Book issuance, returns, Singly Linked List history,
 * Doubly Linked List recently viewed, and Priority Queue overdue tracking.
 */

import { Router } from 'express';
import { Database } from '../db/database.js';
import { LibraryEngine, BorrowRecord } from '../services/LibraryEngine.js';

const router = Router();
const engine = LibraryEngine.getInstance();

// Issue / Borrow Book
router.post('/issue', (req, res) => {
  const { bookId, userId } = req.body;
  if (!bookId || !userId) {
    return res.status(400).json({ error: 'bookId and userId are required' });
  }

  const result = engine.borrowBook(Number(bookId), Number(userId));
  if (!result.success) {
    return res.status(400).json({ error: result.message });
  }
  res.json(result);
});

// Return Book
router.post('/return/:borrowId', (req, res) => {
  const borrowId = Number(req.params.borrowId);
  const result = engine.returnBook(borrowId);
  if (!result.success) {
    return res.status(400).json({ error: result.message });
  }
  res.json(result);
});

// Pay / Clear Overdue Fine
router.post('/pay-fine/:borrowId', (req, res) => {
  const borrowId = Number(req.params.borrowId);
  const result = engine.payFine(borrowId);
  if (!result.success) {
    return res.status(400).json({ error: result.message });
  }
  res.json(result);
});

// Currently Issued Books (for Circulation Desk)
router.get('/issued', (req, res) => {
  const issued = Database.queryAll<BorrowRecord>(`
    SELECT br.*, b.title as book_title, b.author as book_author, b.isbn, b.shelf_location,
           u.name as user_name, u.member_id as user_member_id
    FROM borrow_records br
    JOIN books b ON br.book_id = b.id
    JOIN users u ON br.user_id = u.id
    WHERE br.status IN ('borrowed', 'overdue') AND br.return_date IS NULL
    ORDER BY br.due_date ASC
  `);
  res.json(issued);
});

// Student Borrowing History (Singly Linked List)
router.get('/history/:userId', (req, res) => {
  const userId = Number(req.params.userId);
  const list = engine.studentHistories.get(userId);

  if (!list) {
    return res.json({
      records: [],
      chain: [],
      dataStructure: 'Singly Linked List',
      size: 0,
    });
  }

  res.json({
    records: list.toArray(),
    chain: list.getVisualizationChain(),
    dataStructure: 'Singly Linked List',
    size: list.size(),
  });
});

// Student Active Loans
router.get('/active/:userId', (req, res) => {
  const userId = Number(req.params.userId);
  const loans = Database.queryAll<BorrowRecord>(`
    SELECT br.*, b.title as book_title, b.author as book_author, b.cover_url, b.shelf_location
    FROM borrow_records br
    JOIN books b ON br.book_id = b.id
    WHERE br.user_id = ? AND br.status IN ('borrowed', 'overdue')
    ORDER BY br.due_date ASC
  `, [userId]);

  res.json(loans);
});

// Admin: All Overdue Books prioritized by Max-Heap (Priority Queue)
router.get('/overdue', (req, res) => {
  // Query from SQLite with live days overdue
  const overdueRecords = Database.queryAll<BorrowRecord>(`
    SELECT br.*, b.title as book_title, b.author as book_author, u.name as user_name, u.email as user_email
    FROM borrow_records br
    JOIN books b ON br.book_id = b.id
    JOIN users u ON br.user_id = u.id
    WHERE br.status = 'overdue' AND br.return_date IS NULL
    ORDER BY br.fine_amount DESC, br.due_date ASC
  `);

  res.json({
    totalOverdue: overdueRecords.length,
    overdueRecords,
    priorityQueueSnapshot: engine.overdueHeap.getVisualization(),
    dataStructure: 'Binary Max-Heap / Priority Queue',
  });
});

// Student: Recently Viewed Books (Doubly Linked List)
router.get('/recently-viewed/:userId', (req, res) => {
  const userId = Number(req.params.userId);
  const list = engine.recentlyViewed.get(userId);

  if (!list) {
    return res.json({
      books: [],
      chain: [],
      canGoBack: false,
      canGoForward: false,
      current: null,
    });
  }

  res.json({
    books: list.toArray(),
    chain: list.getVisualizationChain(),
    canGoBack: list.canGoBack(),
    canGoForward: list.canGoForward(),
    current: list.getCurrent(),
    dataStructure: 'Doubly Linked List',
  });
});

// Navigate Doubly Linked List (Back or Forward)
router.post('/recently-viewed/:userId/navigate', (req, res) => {
  const userId = Number(req.params.userId);
  const { direction } = req.body; // 'back' | 'forward'
  const list = engine.recentlyViewed.get(userId);

  if (!list) {
    return res.status(404).json({ error: 'No history found' });
  }

  const result = direction === 'back' ? list.goBack() : list.goForward();
  res.json({
    current: result,
    canGoBack: list.canGoBack(),
    canGoForward: list.canGoForward(),
    chain: list.getVisualizationChain(),
  });
});

export default router;
