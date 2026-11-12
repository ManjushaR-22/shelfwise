/**
 * bookRoutes.ts
 * Book management, Trie autocomplete, Hash Table lookups,
 * Graph recommendations, and Sorting algorithm comparisons.
 */

import { Router } from 'express';
import { Database } from '../db/database.js';
import { LibraryEngine, Book } from '../services/LibraryEngine.js';

const router = Router();
const engine = LibraryEngine.getInstance();

// Autocomplete using Trie
router.get('/autocomplete', (req, res) => {
  const query = (req.query.q as string) || '';
  if (!query || query.trim().length === 0) {
    return res.json([]);
  }

  const suggestions = engine.searchTrie.autocomplete(query, 8);
  res.json(suggestions);
});

// O(1) Lookup using ISBN Hash Table
router.get('/isbn/:isbn', (req, res) => {
  const { isbn } = req.params;
  const book = engine.isbnHashTable.get(isbn);
  if (!book) {
    return res.status(404).json({ error: 'Book not found for this ISBN in Hash Table' });
  }
  res.json({
    book,
    dataStructure: 'Custom Hash Table (Separate Chaining)',
    lookupComplexity: 'O(1) Average',
  });
});

// Get Books Catalog with Sorting Algorithm selector & metrics
router.get('/', (req, res) => {
  const {
    category,
    search,
    sortBy = 'title',
    order = 'asc',
    algorithm = 'quick',
  } = req.query as {
    category?: string;
    search?: string;
    sortBy?: 'title' | 'year' | 'popularity' | 'available';
    order?: 'asc' | 'desc';
    algorithm?: 'bubble' | 'insertion' | 'merge' | 'quick';
  };

  // Run selected custom sorting algorithm
  const sortResult = engine.sortBooks(sortBy, order, algorithm);
  let books = sortResult.sortedArray;

  // Filter by category
  if (category && category !== 'all') {
    const catId = Number(category);
    books = books.filter((b) => b.category_id === catId);
  }

  // Filter by search query
  if (search && search.trim()) {
    const term = search.toLowerCase().trim();
    books = books.filter(
      (b) =>
        b.title.toLowerCase().includes(term) ||
        b.author.toLowerCase().includes(term) ||
        b.isbn.toLowerCase().includes(term)
    );
  }

  res.json({
    books,
    total: books.length,
    metrics: {
      algorithm: sortResult.algorithm,
      comparisons: sortResult.comparisons,
      swaps: sortResult.swaps,
      durationMs: sortResult.durationMs,
      appliedSort: `${sortBy} (${order})`,
    },
  });
});

// Get Categories
router.get('/categories', (req, res) => {
  const categories = Database.queryAll('SELECT * FROM categories ORDER BY name ASC');
  res.json(categories);
});

// Get Book Details by ID
router.get('/:id', (req, res) => {
  const bookId = Number(req.params.id);
  const book = engine.booksArray.toArray().find((b) => b.id === bookId);
  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }

  // If userId query provided, record to Doubly Linked List recently viewed history
  const userId = Number(req.query.userId);
  if (userId) {
    engine.recordRecentlyViewed(userId, bookId);
  }

  res.json(book);
});

// Recommendations using Graph BFS Traversal
router.get('/:id/recommendations', (req, res) => {
  const bookId = Number(req.params.id);
  const recommendations = engine.bookGraph.recommendBFS(bookId, 6);
  res.json({
    startBookId: bookId,
    algorithm: 'Graph BFS Traversal (Breadth-First Search)',
    recommendations,
  });
});

// Admin: Add new book (Pushes to Undo Stack)
router.post('/', (req, res) => {
  const adminUserId = Number(req.body.adminUserId || 1);
  const result = engine.addBook(req.body, adminUserId);
  if (!result.success) {
    return res.status(400).json({ error: result.message });
  }
  res.status(201).json(result);
});

// Admin: Update book (Pushes to Undo Stack)
router.put('/:id', (req, res) => {
  const bookId = Number(req.params.id);
  const adminUserId = Number(req.body.adminUserId || 1);
  const result = engine.updateBook(bookId, req.body, adminUserId);
  if (!result.success) {
    return res.status(400).json({ error: result.message });
  }
  res.json(result);
});

// Admin: Delete book (Pushes to Undo Stack)
router.delete('/:id', (req, res) => {
  const bookId = Number(req.params.id);
  const adminUserId = Number(req.body.adminUserId || 1);
  const result = engine.deleteBook(bookId, adminUserId);
  if (!result.success) {
    return res.status(400).json({ error: result.message });
  }
  res.json(result);
});

export default router;
