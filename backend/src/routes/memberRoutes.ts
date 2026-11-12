/**
 * memberRoutes.ts
 * Member management and Hash Table O(1) Member ID lookup.
 */

import { Router } from 'express';
import { Database } from '../db/database.js';
import { LibraryEngine, User } from '../services/LibraryEngine.js';

const router = Router();
const engine = LibraryEngine.getInstance();

// List all members with stats
router.get('/', (req, res) => {
  const members = Database.queryAll<User & { active_loans: number; total_fines: number }>(`
    SELECT 
      u.id, u.name, u.email, u.role, u.member_id, u.borrow_limit, u.created_at,
      (SELECT COUNT(*) FROM borrow_records br WHERE br.user_id = u.id AND br.status IN ('borrowed', 'overdue')) as active_loans,
      COALESCE((SELECT SUM(fine_amount) FROM borrow_records br WHERE br.user_id = u.id AND br.fine_paid = 0), 0) as total_fines
    FROM users u
    ORDER BY u.role ASC, u.name ASC
  `);

  res.json(members);
});

// Member Lookup using Hash Table (O(1))
router.get('/lookup/:memberId', (req, res) => {
  const { memberId } = req.params;
  const user = engine.memberIdHashTable.get(memberId);

  if (!user) {
    return res.status(404).json({ error: 'Member ID not found in Hash Table' });
  }

  res.json({
    user,
    dataStructure: 'Custom Hash Table (Separate Chaining)',
    lookupComplexity: 'O(1) Average',
  });
});

// Member Details with active loans, reservations, and history
router.get('/:id/details', (req, res) => {
  const userId = Number(req.params.id);
  const user = Database.queryOne<User>('SELECT id, name, email, role, member_id, borrow_limit, created_at FROM users WHERE id = ?', [userId]);
  if (!user) return res.status(404).json({ error: 'Member not found' });

  const activeLoans = Database.queryAll(`
    SELECT br.*, b.title as book_title, b.author as book_author, b.isbn
    FROM borrow_records br
    JOIN books b ON br.book_id = b.id
    WHERE br.user_id = ? AND br.status IN ('borrowed', 'overdue') AND br.return_date IS NULL
  `, [userId]);

  const history = Database.queryAll(`
    SELECT br.*, b.title as book_title, b.author as book_author
    FROM borrow_records br
    JOIN books b ON br.book_id = b.id
    WHERE br.user_id = ?
    ORDER BY br.id DESC
  `, [userId]);

  const reservations = Database.queryAll(`
    SELECT r.*, b.title as book_title
    FROM reservations r
    JOIN books b ON r.book_id = b.id
    WHERE r.user_id = ? AND r.status = 'pending'
    ORDER BY r.queue_position ASC
  `, [userId]);

  const totalFines = Database.queryOne<{ sum: number }>(`
    SELECT COALESCE(SUM(fine_amount), 0) as sum FROM borrow_records
    WHERE user_id = ? AND fine_paid = 0
  `, [userId])?.sum || 0;

  res.json({
    user,
    activeLoans,
    history,
    reservations,
    totalFines: Number(totalFines.toFixed(2)),
  });
});

// Create New Member
router.post('/', (req, res) => {
  const { name, email, member_id, borrow_limit } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const result = engine.addMember({
    name,
    email,
    member_id,
    borrow_limit: borrow_limit ? Number(borrow_limit) : 3,
  });

  if (!result.success) {
    return res.status(400).json({ error: result.message });
  }
  res.status(201).json(result);
});

// Update Member
router.put('/:id', (req, res) => {
  const userId = Number(req.params.id);
  const { name, email, borrow_limit } = req.body;
  const result = engine.updateMember(userId, { name, email, borrow_limit });
  res.json(result);
});

// Delete Member
router.delete('/:id', (req, res) => {
  const userId = Number(req.params.id);
  const result = engine.deleteMember(userId);
  if (!result.success) {
    return res.status(400).json({ error: result.message });
  }
  res.json(result);
});

// Update Member Borrow Limit
router.put('/:id/limit', (req, res) => {
  const userId = Number(req.params.id);
  const { borrowLimit } = req.body;

  if (!borrowLimit || borrowLimit < 1) {
    return res.status(400).json({ error: 'Valid borrow limit required' });
  }

  Database.execute('UPDATE users SET borrow_limit = ? WHERE id = ?', [borrowLimit, userId]);
  engine.refreshAll();

  res.json({ success: true, message: `Borrowing limit updated to ${borrowLimit}` });
});

export default router;
