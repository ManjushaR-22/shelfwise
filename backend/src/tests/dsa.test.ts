/**
 * dsa.test.ts
 * Unit test suite verifying correctness of all 12 custom Data Structures & Algorithms.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { DynamicArray } from '../data-structures/DynamicArray.js';
import { SinglyLinkedList } from '../data-structures/SinglyLinkedList.js';
import { DoublyLinkedList } from '../data-structures/DoublyLinkedList.js';
import { Stack } from '../data-structures/Stack.js';
import { Queue } from '../data-structures/Queue.js';
import { CircularQueue } from '../data-structures/CircularQueue.js';
import { HashTable } from '../data-structures/HashTable.js';
import { AVLTree } from '../data-structures/AVLTree.js';
import { PriorityQueue } from '../data-structures/PriorityQueue.js';
import { Trie } from '../data-structures/Trie.js';
import { BookGraph } from '../data-structures/Graph.js';
import { bubbleSort, insertionSort, mergeSort, quickSort } from '../algorithms/sorting.js';
import { binarySearch } from '../algorithms/searching.js';

test('1. Dynamic Array: Push, Pop, Resize, and Index Operations', () => {
  const arr = new DynamicArray<number>(2);
  assert.equal(arr.size(), 0);
  assert.equal(arr.getCapacity(), 2);

  arr.push(10);
  arr.push(20);
  assert.equal(arr.getCapacity(), 2);

  // Trigger resize (doubling)
  arr.push(30);
  assert.equal(arr.size(), 3);
  assert.equal(arr.getCapacity(), 4);

  arr.insertAt(1, 15);
  assert.deepEqual(arr.toArray(), [10, 15, 20, 30]);

  const deleted = arr.deleteAt(1);
  assert.equal(deleted, 15);
  assert.deepEqual(arr.toArray(), [10, 20, 30]);
});

test('2. Singly Linked List: Append, Prepend, Traversal', () => {
  const list = new SinglyLinkedList<string>();
  list.append('Book A');
  list.append('Book B');
  list.prepend('Book 0');

  assert.equal(list.size(), 3);
  assert.deepEqual(list.toArray(), ['Book 0', 'Book A', 'Book B']);

  const found = list.find((b) => b === 'Book A');
  assert.equal(found, 'Book A');
});

test('3. Doubly Linked List: Visit and Bidirectional Navigation', () => {
  const history = new DoublyLinkedList<string>(5);
  history.visit('Page 1');
  history.visit('Page 2');
  history.visit('Page 3');

  assert.equal(history.getCurrent(), 'Page 3');
  assert.equal(history.canGoBack(), true);
  assert.equal(history.canGoForward(), false);

  assert.equal(history.goBack(), 'Page 2');
  assert.equal(history.goBack(), 'Page 1');
  assert.equal(history.canGoBack(), false);

  assert.equal(history.goForward(), 'Page 2');
});

test('4. Stack: Push, Pop, Peek, LIFO Ordering', () => {
  const stack = new Stack<string>(10);
  assert.equal(stack.isEmpty(), true);

  stack.push('Action 1');
  stack.push('Action 2');
  stack.push('Action 3');

  assert.equal(stack.peek(), 'Action 3');
  assert.equal(stack.pop(), 'Action 3');
  assert.equal(stack.pop(), 'Action 2');
  assert.equal(stack.size(), 1);
});

test('5. FIFO Queue: Enqueue, Dequeue, Front', () => {
  const queue = new Queue<string>();
  queue.enqueue('Student 1');
  queue.enqueue('Student 2');
  queue.enqueue('Student 3');

  assert.equal(queue.front(), 'Student 1');
  assert.equal(queue.dequeue(), 'Student 1');
  assert.equal(queue.dequeue(), 'Student 2');
  assert.equal(queue.size(), 1);
});

test('6. Circular Queue: Ring Wrapping and Modular Slot Arithmetic', () => {
  const cq = new CircularQueue<number>(3);
  cq.enqueue(100);
  cq.enqueue(200);
  cq.enqueue(300);

  assert.equal(cq.isFull(), true);
  // Enqueue to full queue with overwrite
  cq.enqueue(400, true);
  assert.equal(cq.dequeue(), 200);
  assert.equal(cq.dequeue(), 300);
  assert.equal(cq.dequeue(), 400);
  assert.equal(cq.isEmpty(), true);
});

test('7. Hash Table: Collision Handling with Separate Chaining', () => {
  const ht = new HashTable<string, { title: string }>(5);
  ht.put('ISBN-1', { title: 'First Book' });
  ht.put('ISBN-2', { title: 'Second Book' });
  ht.put('ISBN-3', { title: 'Third Book' });

  assert.equal(ht.get('ISBN-1')?.title, 'First Book');
  assert.equal(ht.get('ISBN-2')?.title, 'Second Book');
  assert.equal(ht.has('ISBN-99'), false);

  ht.remove('ISBN-2');
  assert.equal(ht.has('ISBN-2'), false);
});

test('8. AVL Tree: Height Balancing and In-Order Traversal', () => {
  const avl = new AVLTree<number, string>();
  // Insert in strictly ascending order (would produce degenerate list in normal BST)
  avl.insert(10, 'Ten');
  avl.insert(20, 'Twenty');
  avl.insert(30, 'Thirty');
  avl.insert(40, 'Forty');
  avl.insert(50, 'Fifty');

  // Height of balanced AVL tree with 5 nodes should be 3 (not 5)
  assert.ok(avl.getTreeHeight() <= 3);
  assert.equal(avl.search(30), 'Thirty');
  assert.deepEqual(avl.inOrderTraversal(), ['Ten', 'Twenty', 'Thirty', 'Forty', 'Fifty']);
});

test('9. Priority Queue (Max-Heap): Highest Priority Extracted First', () => {
  const pq = new PriorityQueue<string>();
  pq.enqueue('Task Low', 5);
  pq.enqueue('Task Critical', 50);
  pq.enqueue('Task Medium', 20);

  assert.equal(pq.dequeue()?.item, 'Task Critical');
  assert.equal(pq.dequeue()?.item, 'Task Medium');
  assert.equal(pq.dequeue()?.item, 'Task Low');
});

test('10. Trie: Prefix Autocomplete', () => {
  const trie = new Trie<number>();
  trie.insert('Algorithms', 1);
  trie.insert('Algebra', 2);
  trie.insert('Artificial Intelligence', 3);
  trie.insert('Database', 4);

  const algMatches = trie.autocomplete('alg');
  assert.equal(algMatches.length, 2);
  assert.ok(algMatches.some((m) => m.word === 'Algorithms'));
  assert.ok(algMatches.some((m) => m.word === 'Algebra'));
});

test('11. Graph: Book Recommendations with BFS Traversal', () => {
  const graph = new BookGraph<{ title: string }>();
  graph.addVertex(1, { title: 'Book 1' });
  graph.addVertex(2, { title: 'Book 2' });
  graph.addVertex(3, { title: 'Book 3' });

  graph.addEdge(1, 2, 8, 'same_category');
  graph.addEdge(2, 3, 5, 'co_borrowed');

  const recs = graph.recommendBFS(1, 5);
  assert.ok(recs.length >= 2);
  assert.equal(recs[0].book.title, 'Book 2'); // Direct neighbor with higher weight
});

test('12. Sorting & Searching Algorithms: Correctness Verification', () => {
  const raw = [64, 34, 25, 12, 22, 11, 90];
  const expected = [11, 12, 22, 25, 34, 64, 90];
  const cmp = (a: number, b: number) => a - b;

  assert.deepEqual(bubbleSort(raw, cmp).sortedArray, expected);
  assert.deepEqual(insertionSort(raw, cmp).sortedArray, expected);
  assert.deepEqual(mergeSort(raw, cmp).sortedArray, expected);
  assert.deepEqual(quickSort(raw, cmp).sortedArray, expected);

  // Binary search on sorted array
  const bSearch = binarySearch(expected, 25, (n) => n);
  assert.equal(bSearch.foundIndex, 3);
});
