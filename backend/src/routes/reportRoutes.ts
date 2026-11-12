/**
 * reportRoutes.ts
 * Analytics KPIs, Recharts data series, and borrowing trends.
 */

import { Router } from 'express';
import { Database } from '../db/database.js';

const router = Router();

router.get('/statistics', (req, res) => {
  // Aggregate KPIs
  const totalBooks = Database.queryOne<{ sum: number }>('SELECT COALESCE(SUM(total_copies), 0) as sum FROM books')?.sum || 0;
  const availableBooks = Database.queryOne<{ sum: number }>('SELECT COALESCE(SUM(available_copies), 0) as sum FROM books')?.sum || 0;
  const totalTitles = Database.queryOne<{ count: number }>('SELECT COUNT(*) as count FROM books')?.count || 0;
  const totalMembers = Database.queryOne<{ count: number }>("SELECT COUNT(*) as count FROM users WHERE role = 'student'")?.count || 0;
  
  const currentlyIssued = Database.queryOne<{ count: number }>(`
    SELECT COUNT(*) as count FROM borrow_records WHERE status IN ('borrowed', 'overdue') AND return_date IS NULL
  `)?.count || 0;

  const overdueBooks = Database.queryOne<{ count: number }>(`
    SELECT COUNT(*) as count FROM borrow_records WHERE status = 'overdue' AND return_date IS NULL
  `)?.count || 0;

  const pendingReservations = Database.queryOne<{ count: number }>(`
    SELECT COUNT(*) as count FROM reservations WHERE status = 'pending'
  `)?.count || 0;

  const totalFinesAccrued = Database.queryOne<{ sum: number }>(`
    SELECT COALESCE(SUM(fine_amount), 0) as sum FROM borrow_records
  `)?.sum || 0.0;

  const outstandingFines = Database.queryOne<{ sum: number }>(`
    SELECT COALESCE(SUM(fine_amount), 0) as sum FROM borrow_records WHERE fine_paid = 0
  `)?.sum || 0.0;

  const collectedFines = Database.queryOne<{ sum: number }>(`
    SELECT COALESCE(SUM(fine_amount), 0) as sum FROM borrow_records WHERE fine_paid = 1
  `)?.sum || 0.0;

  // Most Borrowed Books (Top 8)
  const popularBooks = Database.queryAll<{ title: string; author: string; borrow_count: number }>(`
    SELECT b.title, b.author, COUNT(br.id) as borrow_count
    FROM books b
    LEFT JOIN borrow_records br ON b.id = br.book_id
    GROUP BY b.id
    ORDER BY borrow_count DESC, b.popularity_score DESC
    LIMIT 8
  `);

  // Most Active Members
  const activeMembers = Database.queryAll<{ name: string; email: string; member_id: string; borrow_count: number }>(`
    SELECT u.name, u.email, u.member_id, COUNT(br.id) as borrow_count
    FROM users u
    JOIN borrow_records br ON u.id = br.user_id
    GROUP BY u.id
    ORDER BY borrow_count DESC
    LIMIT 6
  `);

  // Category Distribution
  const categoryStats = Database.queryAll<{ name: string; count: number }>(`
    SELECT c.name, COUNT(b.id) as count
    FROM categories c
    LEFT JOIN books b ON c.id = b.category_id
    GROUP BY c.id
    ORDER BY count DESC
  `);

  // Monthly Activity Trend (Simulated realistic trend data for Recharts)
  const monthlyActivity = [
    { month: 'Jun', borrows: 42, returns: 38 },
    { month: 'Jul', borrows: 55, returns: 50 },
    { month: 'Aug', borrows: 80, returns: 72 },
    { month: 'Sep', borrows: 124, returns: 110 },
    { month: 'Oct', borrows: 145, returns: 135 },
    { month: 'Nov', borrows: 98, returns: 89 },
  ];

  // Recent Transactions
  const recentTransactions = Database.queryAll(`
    SELECT br.id, br.issue_date, br.due_date, br.return_date, br.status, br.fine_amount, br.fine_paid,
           b.title as book_title, u.name as user_name
    FROM borrow_records br
    JOIN books b ON br.book_id = b.id
    JOIN users u ON br.user_id = u.id
    ORDER BY br.id DESC
    LIMIT 10
  `);

  // All Currently Issued Loans
  const currentlyIssuedList = Database.queryAll(`
    SELECT br.id, br.issue_date, br.due_date, br.status, br.fine_amount,
           b.title as book_title, b.isbn, u.name as user_name, u.member_id
    FROM borrow_records br
    JOIN books b ON br.book_id = b.id
    JOIN users u ON br.user_id = u.id
    WHERE br.status IN ('borrowed', 'overdue') AND br.return_date IS NULL
    ORDER BY br.due_date ASC
  `);

  res.json({
    kpis: {
      totalTitles,
      totalBooks,
      availableBooks,
      totalMembers,
      currentlyIssued,
      overdueBooks,
      pendingReservations,
      totalFinesAccrued: Number(totalFinesAccrued.toFixed(2)),
      outstandingFines: Number(outstandingFines.toFixed(2)),
      collectedFines: Number(collectedFines.toFixed(2)),
    },
    popularBooks,
    activeMembers,
    categoryStats,
    monthlyActivity,
    recentTransactions,
    currentlyIssuedList,
  });
});

export default router;
