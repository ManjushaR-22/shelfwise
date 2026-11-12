/**
 * types/index.ts
 * Shared data structures and domain types for ShelfWise.
 */

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'student';
  member_id: string;
  borrow_limit: number;
  active_loans?: number;
  total_fines?: number;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  icon: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  category_id: number;
  category_name?: string;
  publication_year: number;
  total_copies: number;
  available_copies: number;
  shelf_location: string;
  publisher?: string;
  cover_url: string;
  description: string;
  popularity_score: number;
}

export interface BorrowRecord {
  id: number;
  book_id: number;
  book_title?: string;
  book_author?: string;
  user_id: number;
  user_name?: string;
  issue_date: string;
  due_date: string;
  return_date: string | null;
  status: 'borrowed' | 'returned' | 'overdue';
  fine_amount: number;
  fine_paid: number;
  days_overdue?: number;
}

export interface Reservation {
  id: number;
  book_id: number;
  book_title?: string;
  author?: string;
  cover_url?: string;
  user_id: number;
  user_name?: string;
  reservation_date: string;
  queue_position: number;
  status: 'pending' | 'fulfilled' | 'cancelled';
}

export interface SortMetrics {
  algorithm: string;
  comparisons: number;
  swaps: number;
  durationMs: number;
  appliedSort: string;
}

export interface DSALabSnapshot {
  dynamicArray: {
    size: number;
    capacity: number;
    loadFactor: number;
    rawSlots: Array<{ index: number; isFilled: boolean; value: Book | null }>;
  };
  stackUndo: {
    size: number;
    isEmpty: boolean;
    items: Array<{ index: number; data: any; isTop: boolean }>;
  };
  circularQueue: {
    capacity: number;
    size: number;
    slots: Array<{
      slotIndex: number;
      value: any;
      isHead: boolean;
      isTail: boolean;
      isOccupied: boolean;
    }>;
  };
  hashTableISBN: {
    totalItems: number;
    capacity: number;
    loadFactor: number;
    populatedBuckets: number;
    totalCollisions: number;
    buckets: Array<{
      bucketIndex: number;
      chainLength: number;
      entries: Array<{ key: string; value: Book }>;
    }>;
  };
  avlTree: {
    size: number;
    height: number;
    tree: any;
  };
  priorityQueueOverdue: {
    array: Array<{ index: number; priority: number; item: BorrowRecord; leftChild?: number; rightChild?: number }>;
    tree: any;
  };
  trie: {
    totalWords: number;
    tree: any;
  };
  graph: {
    nodes: Array<{ id: number; label: string; data: Book }>;
    links: Array<{ source: number; target: number; weight: number; type: string }>;
  };
  reservationQueuesSummary: Array<{
    bookId: number;
    size: number;
    waitingList: Array<{ position: number; data: Reservation; isFront: boolean; isRear: boolean }>;
  }>;
}
