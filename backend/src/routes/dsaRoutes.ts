/**
 * dsaRoutes.ts
 * Dedicated API endpoints for the DSA Lab Visualizer and Interactive Demonstrator.
 */

import { Router } from 'express';
import { LibraryEngine } from '../services/LibraryEngine.js';
import { bubbleSort, insertionSort, mergeSort, quickSort } from '../algorithms/sorting.js';
import { binarySearch, linearSearch } from '../algorithms/searching.js';

const router = Router();
const engine = LibraryEngine.getInstance();

// 1. Get full live snapshot of all 12 DSA instances
router.get('/snapshot', (req, res) => {
  res.json(engine.getDSALabSnapshot());
});

// 2. Stack Undo
router.post('/stack/undo', (req, res) => {
  const result = engine.undoLastAction();
  res.json({
    ...result,
    stackState: engine.undoStack.getVisualization(),
  });
});

// 3. Circular Queue Operations
router.post('/circular-queue/enqueue', (req, res) => {
  const { title, message } = req.body;
  const newItem = {
    id: Date.now(),
    userId: 1,
    title: title || 'System Broadcast',
    message: message || 'Notice: Library inventory audit scheduled.',
    timestamp: new Date().toLocaleTimeString(),
  };

  const success = engine.notificationQueue.enqueue(newItem, true);
  res.json({
    success,
    item: newItem,
    ring: engine.notificationQueue.getRingVisualization(),
    size: engine.notificationQueue.size(),
  });
});

router.post('/circular-queue/dequeue', (req, res) => {
  const dequeued = engine.notificationQueue.dequeue();
  res.json({
    dequeued,
    ring: engine.notificationQueue.getRingVisualization(),
    size: engine.notificationQueue.size(),
  });
});

// 4. AVL Tree Interactive Test
router.post('/avl/search', (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });

  const start = performance.now();
  const book = engine.titleAVLTree.search(title.toLowerCase().trim());
  const durationMs = Number((performance.now() - start).toFixed(3));

  res.json({
    found: book !== null,
    book,
    durationMs,
    complexity: 'O(log n)',
  });
});

// 5. Hash Table Diagnostic & Bucket Inspector
router.get('/hash-table/stats', (req, res) => {
  res.json({
    isbnTable: engine.isbnHashTable.getDiagnostics(),
    memberTable: engine.memberIdHashTable.getDiagnostics(),
  });
});

// 6. Max-Heap Priority Queue Extraction
router.post('/priority-queue/dequeue', (req, res) => {
  const extracted = engine.overdueHeap.dequeue();
  res.json({
    extracted,
    remainingSnapshot: engine.overdueHeap.getVisualization(),
  });
});

// 7. Comparative Sorting Benchmark Arena
router.post('/benchmark/sort', (req, res) => {
  const { sampleSize = 500, distribution = 'random' } = req.body;
  const size = Math.min(Math.max(Number(sampleSize), 50), 2000);

  // Generate dataset
  let numbers: number[] = [];
  if (distribution === 'random') {
    numbers = Array.from({ length: size }, () => Math.floor(Math.random() * 10000));
  } else if (distribution === 'reversed') {
    numbers = Array.from({ length: size }, (_, i) => size - i);
  } else {
    // Nearly sorted
    numbers = Array.from({ length: size }, (_, i) => i + (Math.random() < 0.1 ? Math.floor(Math.random() * 20) : 0));
  }

  const numCompare = (a: number, b: number) => a - b;

  const bubble = bubbleSort([...numbers], numCompare);
  const insertion = insertionSort([...numbers], numCompare);
  const merge = mergeSort([...numbers], numCompare);
  const quick = quickSort([...numbers], numCompare);

  res.json({
    datasetInfo: {
      size,
      distribution,
    },
    results: [
      {
        name: 'Bubble Sort',
        timeComplexity: 'O(n²)',
        comparisons: bubble.comparisons,
        swaps: bubble.swaps,
        durationMs: bubble.durationMs,
      },
      {
        name: 'Insertion Sort',
        timeComplexity: 'O(n²)',
        comparisons: insertion.comparisons,
        swaps: insertion.swaps,
        durationMs: insertion.durationMs,
      },
      {
        name: 'Merge Sort',
        timeComplexity: 'O(n log n)',
        comparisons: merge.comparisons,
        swaps: merge.swaps,
        durationMs: merge.durationMs,
      },
      {
        name: 'Quick Sort',
        timeComplexity: 'O(n log n)',
        comparisons: quick.comparisons,
        swaps: quick.swaps,
        durationMs: quick.durationMs,
      },
    ],
  });
});

// 8. Search Benchmark (Binary Search vs Linear Search)
router.post('/benchmark/search', (req, res) => {
  const { sampleSize = 1000 } = req.body;
  const size = Number(sampleSize);
  const sortedNumbers = Array.from({ length: size }, (_, i) => i * 3);
  const target = sortedNumbers[Math.floor(size * 0.75)]; // 75% in

  const bSearch = binarySearch(sortedNumbers, target, (n) => n);
  const lSearch = linearSearch(sortedNumbers, (n) => n === target);

  res.json({
    target,
    arraySize: size,
    binarySearch: bSearch,
    linearSearch: lSearch,
  });
});

export default router;
