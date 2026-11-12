/**
 * reservationRoutes.ts
 * FIFO Queue reservation waitlist endpoints.
 */

import { Router } from 'express';
import { Database } from '../db/database.js';
import { LibraryEngine, Reservation } from '../services/LibraryEngine.js';

const router = Router();
const engine = LibraryEngine.getInstance();

// Get all active reservations for Library Administration
router.get('/', (req, res) => {
  const reservations = Database.queryAll<Reservation & { book_title: string; book_author: string; user_name: string; user_member_id: string }>(`
    SELECT r.*, b.title as book_title, b.author as book_author, b.isbn,
           u.name as user_name, u.email as user_email, u.member_id as user_member_id
    FROM reservations r
    JOIN books b ON r.book_id = b.id
    JOIN users u ON r.user_id = u.id
    WHERE r.status = 'pending'
    ORDER BY r.book_id ASC, r.queue_position ASC
  `);

  res.json(reservations);
});

// Reserve a book (joins FIFO Queue)
router.post('/', (req, res) => {
  const { bookId, userId } = req.body;
  if (!bookId || !userId) {
    return res.status(400).json({ error: 'bookId and userId are required' });
  }

  const result = engine.reserveBook(Number(bookId), Number(userId));
  if (!result.success) {
    return res.status(400).json({ error: result.message });
  }
  res.status(201).json(result);
});

// Get FIFO Waitlist for a specific book
router.get('/book/:bookId', (req, res) => {
  const bookId = Number(req.params.bookId);
  const queue = engine.reservationQueues.get(bookId);

  res.json({
    bookId,
    totalWaiting: queue ? queue.size() : 0,
    waitingList: queue ? queue.getVisualization() : [],
    dataStructure: 'FIFO Queue (First-In, First-Out)',
  });
});

// Get student's reservations
router.get('/student/:userId', (req, res) => {
  const userId = Number(req.params.userId);
  const reservations = Database.queryAll<Reservation>(`
    SELECT r.*, b.title as book_title, b.author as book_author, b.cover_url
    FROM reservations r
    JOIN books b ON r.book_id = b.id
    WHERE r.user_id = ? AND r.status = 'pending'
    ORDER BY r.queue_position ASC
  `, [userId]);

  res.json(reservations);
});

// Cancel a reservation
router.delete('/:id', (req, res) => {
  const resId = Number(req.params.id);
  const reservation = Database.queryOne<Reservation>('SELECT * FROM reservations WHERE id = ?', [resId]);

  if (!reservation) {
    return res.status(404).json({ error: 'Reservation not found' });
  }

  Database.execute('UPDATE reservations SET status = ? WHERE id = ?', ['cancelled', resId]);

  // Remove from in-memory queue
  const q = engine.reservationQueues.get(reservation.book_id);
  if (q) {
    q.removeBy((r) => r.id === resId);
  }

  res.json({ success: true, message: 'Reservation cancelled successfully' });
});

export default router;
