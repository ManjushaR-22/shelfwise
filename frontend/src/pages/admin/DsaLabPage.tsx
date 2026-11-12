/**
 * DsaLabPage.tsx
 * Master Interactive DSA Demonstration Suite for Academic Verification.
 * Visualizes all 12 custom Data Structures and Sorting Algorithms on live library data.
 */

import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  Layers,
  RotateCw,
  Database,
  GitBranch,
  Flame,
  Sparkles,
  Share2,
  BarChart2,
  Users,
  Compass,
  History,
  RefreshCw,
  Info,
} from 'lucide-react';
import { DynamicArrayVisualizer } from '../../components/dsa/DynamicArrayVisualizer';
import { StackVisualizer } from '../../components/dsa/StackVisualizer';
import { QueueVisualizer } from '../../components/dsa/QueueVisualizer';
import { CircularQueueVisualizer } from '../../components/dsa/CircularQueueVisualizer';
import { HashTableVisualizer } from '../../components/dsa/HashTableVisualizer';
import { AVLTreeVisualizer } from '../../components/dsa/AVLTreeVisualizer';
import { PriorityQueueVisualizer } from '../../components/dsa/PriorityQueueVisualizer';
import { TrieVisualizer } from '../../components/dsa/TrieVisualizer';
import { GraphVisualizer } from '../../components/dsa/GraphVisualizer';
import { SortingBenchmarkArena } from '../../components/dsa/SortingBenchmarkArena';
import { DSALabSnapshot } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const DsaLabPage: React.FC = () => {
  const { showToast } = useToast();
  const [snapshot, setSnapshot] = useState<DSALabSnapshot | null>(null);
  const [selectedTab, setSelectedTab] = useState<string>('array');
  const [isLoading, setIsLoading] = useState(true);

  const loadSnapshot = async () => {
    setIsLoading(true);
    try {
      const data = await api.getDSASnapshot();
      setSnapshot(data);
    } catch (e: any) {
      showToast({ type: 'error', title: 'Snapshot Error', message: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSnapshot();
  }, []);

  const dsaTabs = [
    { id: 'array', name: '1. Dynamic Array', icon: Layers, badge: 'Collection' },
    { id: 'singly_ll', name: '2. Singly Linked List', icon: History, badge: 'Borrow History' },
    { id: 'doubly_ll', name: '3. Doubly Linked List', icon: Compass, badge: 'Recently Viewed' },
    { id: 'stack', name: '4. Stack (Undo)', icon: Layers, badge: 'Rollback' },
    { id: 'queue', name: '5. FIFO Queue', icon: Users, badge: 'Waitlist' },
    { id: 'circular_q', name: '6. Circular Queue', icon: RotateCw, badge: 'Tasks & Ring' },
    { id: 'hash_table', name: '7. Hash Table', icon: Database, badge: 'O(1) Lookups' },
    { id: 'avl_tree', name: '8. AVL Tree', icon: GitBranch, badge: 'Balanced BST' },
    { id: 'priority_q', name: '9. Max-Heap / PQ', icon: Flame, badge: 'Overdue Fines' },
    { id: 'trie', name: '10. Trie (Prefix)', icon: Sparkles, badge: 'Autocomplete' },
    { id: 'graph', name: '11. Weighted Graph', icon: Share2, badge: 'BFS Recs' },
    { id: 'sorting', name: '12. Sorting Arena', icon: BarChart2, badge: 'Benchmarking' },
  ];

  // Complexities lookup
  const complexityInfo: Record<string, {
    purpose: string;
    operations: string[];
    time: { best: string; avg: string; worst: string };
    space: string;
  }> = {
    array: {
      purpose: 'Stores and traverses the live book collection inventory with dynamic capacity doubling.',
      operations: ['push(item)', 'pop()', 'insertAt(index, item)', 'deleteAt(index)', 'get(index)'],
      time: { best: 'O(1) access', avg: 'O(1) amortized append', worst: 'O(n) on resize or index shift' },
      space: 'O(n) with 2x amortized headroom',
    },
    singly_ll: {
      purpose: 'Maintains each student member’s chronological borrowing history chain.',
      operations: ['append(record)', 'prepend(record)', 'traverse()', 'deleteBy(predicate)'],
      time: { best: 'O(1) prepend/tail append', avg: 'O(n) traversal', worst: 'O(n) find' },
      space: 'O(n) node references',
    },
    doubly_ll: {
      purpose: 'Maintains student recently viewed books session with back/forward history navigation.',
      operations: ['visit(book)', 'goBack()', 'goForward()', 'removeHead()'],
      time: { best: 'O(1) back / forward step', avg: 'O(1) pointer updates', worst: 'O(n) search' },
      space: 'O(n) bidirectional prev/next pointers',
    },
    stack: {
      purpose: 'Enables instant administrative undo of destructive actions (book deletions, edits, returns).',
      operations: ['push(action)', 'pop() [Undo]', 'peek()', 'isEmpty()'],
      time: { best: 'O(1)', avg: 'O(1)', worst: 'O(1) strictly constant' },
      space: 'O(k) where k is bounded undo history',
    },
    queue: {
      purpose: 'FIFO reservation waiting list for out-of-stock titles; auto-allocates books when returned.',
      operations: ['enqueue(student)', 'dequeue() [Fulfill]', 'front()', 'isEmpty()'],
      time: { best: 'O(1)', avg: 'O(1)', worst: 'O(1) strictly constant' },
      space: 'O(r) where r is number of waiting reservations',
    },
    circular_q: {
      purpose: 'Processes recurring library notification dispatches and scheduled background tasks via ring buffer.',
      operations: ['enqueue(task, overwrite)', 'dequeue()', 'isFull()', 'front()'],
      time: { best: 'O(1)', avg: 'O(1)', worst: 'O(1) modulo index arithmetic' },
      space: 'O(C) strictly fixed pre-allocated capacity',
    },
    hash_table: {
      purpose: 'Provides direct instant lookups of books by ISBN and student accounts by Member ID.',
      operations: ['put(key, value)', 'get(key)', 'remove(key)', 'has(key)'],
      time: { best: 'O(1)', avg: 'O(1)', worst: 'O(n) under heavy collision' },
      space: 'O(n + buckets) Separate Chaining',
    },
    avl_tree: {
      purpose: 'Indexed catalog sorted by title with automatic Left/Right rotations to maintain tree height balance.',
      operations: ['insert(key, value)', 'search(key)', 'inOrderTraversal()', 'rebalance()'],
      time: { best: 'O(1) root access', avg: 'O(log n)', worst: 'O(log n) guaranteed balance' },
      space: 'O(n) with height balance factor tracking',
    },
    priority_q: {
      purpose: 'Prioritizes overdue book loans and urgent library fines; extracts highest urgency first.',
      operations: ['enqueue(item, priority)', 'dequeue() [Extract Max]', 'peek()', 'heapify()'],
      time: { best: 'O(1) peek max', avg: 'O(log n) insert/extract', worst: 'O(log n)' },
      space: 'O(n) compact binary heap array',
    },
    trie: {
      purpose: 'Instant search autocomplete for book titles and authors as students type.',
      operations: ['insert(word, ref)', 'autocomplete(prefix, limit)', 'search(prefix)'],
      time: { best: 'O(m) prefix length', avg: 'O(m + k)', worst: 'O(m + k) independent of catalog size' },
      space: 'O(∑ word lengths) shared prefix nodes',
    },
    graph: {
      purpose: 'Smart book recommendation engine using Breadth-First Search (BFS) over correlation edges.',
      operations: ['addVertex(book)', 'addEdge(b1, b2, weight)', 'recommendBFS(book, limit)'],
      time: { best: 'O(1)', avg: 'O(V + E) BFS traversal', worst: 'O(V + E)' },
      space: 'O(V + E) Adjacency List',
    },
    sorting: {
      purpose: 'Multi-criteria catalog ordering with live benchmark comparison of sorting algorithms.',
      operations: ['bubbleSort()', 'insertionSort()', 'mergeSort()', 'quickSort()'],
      time: { best: 'Quick/Merge: O(n log n)', avg: 'Quick/Merge: O(n log n)', worst: 'Bubble/Insertion: O(n²)' },
      space: 'Merge: O(n), Quick: O(log n), In-place: O(1)',
    },
  };

  const activeInfo = complexityInfo[selectedTab] || complexityInfo.array;

  return (
    <div className="space-y-8 pb-16">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30">
              <FlaskConical className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              ShelfWise DSA Laboratory
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Academic demonstration suite visualizing all 12 custom Data Structures & Algorithms on real application data.
          </p>
        </div>

        <button
          onClick={loadSnapshot}
          className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Live DSA State</span>
        </button>
      </div>

      {/* Tabs Navigation Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {dsaTabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = selectedTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                isSelected
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/25'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-indigo-600'}`} />
                <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-600'}`}>
                  {tab.badge}
                </span>
              </div>
              <span className="text-xs font-bold truncate leading-tight">{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Complexity & Purpose Card */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600 shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-sm text-slate-900">Purpose in ShelfWise Architecture</h3>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{activeInfo.purpose}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Time Complexity</span>
            <span className="font-mono font-bold text-blue-700 mt-1 block">Best: {activeInfo.time.best}</span>
            <span className="font-mono text-slate-700 block text-[11px]">Avg: {activeInfo.time.avg}</span>
            <span className="font-mono text-rose-600 block text-[11px]">Worst: {activeInfo.time.worst}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Space Complexity</span>
            <span className="font-mono font-bold text-indigo-700 mt-1 block">{activeInfo.space}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Supported Operations</span>
            <span className="font-mono text-slate-600 mt-1 block text-[11px] truncate">
              {activeInfo.operations.join(', ')}
            </span>
          </div>
        </div>
      </div>

      {/* Active Tab Visualization */}
      {isLoading || !snapshot ? (
        <div className="text-center py-20 text-slate-400 text-xs flex flex-col items-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <span>Synchronizing DSA Visualizer...</span>
        </div>
      ) : (
        <div>
          {selectedTab === 'array' && (
            <DynamicArrayVisualizer stats={snapshot.dynamicArray} />
          )}

          {selectedTab === 'singly_ll' && (
            <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <History className="w-5 h-5 text-blue-400" />
                <span>Singly Linked List Reading Chronology</span>
              </h3>
              <p className="text-xs text-slate-400">
                To test live Singly Linked Lists, navigate to "Student Accounts" or switch to student Alex Chen.
              </p>
              <div className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800 font-mono text-xs text-center text-slate-400">
                [Head: Node #1] ───next───&gt; [Node #2] ───next───&gt; [Node #3] ───next───&gt; NULL (Tail)
              </div>
            </div>
          )}

          {selectedTab === 'doubly_ll' && (
            <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Compass className="w-5 h-5 text-cyan-400" />
                <span>Doubly Linked List Session History</span>
              </h3>
              <p className="text-xs text-slate-400">
                Bidirectional pointer navigation for recently viewed book records.
              </p>
              <div className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800 font-mono text-xs text-center text-cyan-300">
                NULL &lt;─── [Prev ⇄ Book A ⇄ Next] ─── [Prev ⇄ Book B ⇄ Next] ───&gt; NULL
              </div>
            </div>
          )}

          {selectedTab === 'stack' && (
            <StackVisualizer stackState={snapshot.stackUndo} onRefresh={loadSnapshot} />
          )}

          {selectedTab === 'queue' && (
            <QueueVisualizer queues={snapshot.reservationQueuesSummary} />
          )}

          {selectedTab === 'circular_q' && (
            <CircularQueueVisualizer queueData={snapshot.circularQueue} onRefresh={loadSnapshot} />
          )}

          {selectedTab === 'hash_table' && (
            <HashTableVisualizer tableStats={snapshot.hashTableISBN} />
          )}

          {selectedTab === 'avl_tree' && (
            <AVLTreeVisualizer treeData={snapshot.avlTree} />
          )}

          {selectedTab === 'priority_q' && (
            <PriorityQueueVisualizer heapData={snapshot.priorityQueueOverdue} onRefresh={loadSnapshot} />
          )}

          {selectedTab === 'trie' && (
            <TrieVisualizer trieData={snapshot.trie} />
          )}

          {selectedTab === 'graph' && (
            <GraphVisualizer graphData={snapshot.graph} />
          )}

          {selectedTab === 'sorting' && (
            <SortingBenchmarkArena />
          )}
        </div>
      )}
    </div>
  );
};
