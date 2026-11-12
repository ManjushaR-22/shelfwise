/**
 * LibraryEngine.ts
 * Central In-Memory DSA Engine synced with SQLite.
 * Manages all 12 custom Data Structures and Algorithms with real-world application logic.
 */

import { Database } from '../db/database.js';
import { DynamicArray } from '../data-structures/DynamicArray.js';
import { SinglyLinkedList } from '../data-structures/SinglyLinkedList.js';
import { DoublyLinkedList } from '../data-structures/DoublyLinkedList.js';
import { Stack, UndoableAction } from '../data-structures/Stack.js';
import { Queue } from '../data-structures/Queue.js';
import { CircularQueue } from '../data-structures/CircularQueue.js';
import { HashTable } from '../data-structures/HashTable.js';
import { AVLTree } from '../data-structures/AVLTree.js';
import { PriorityQueue } from '../data-structures/PriorityQueue.js';
import { Trie } from '../data-structures/Trie.js';
import { BookGraph } from '../data-structures/Graph.js';
import { bubbleSort, insertionSort, mergeSort, quickSort, SortMetrics } from '../algorithms/sorting.js';
import { binarySearch, linearSearch } from '../algorithms/searching.js';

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

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'student';
  member_id: string;
  borrow_limit: number;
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
  user_id: number;
  user_name?: string;
  reservation_date: string;
  queue_position: number;
  status: 'pending' | 'fulfilled' | 'cancelled';
}

export class LibraryEngine {
  private static instance: LibraryEngine | null = null;

  // A. Dynamic Array for Book Inventory
  public booksArray = new DynamicArray<Book>(32);

  // B. Singly Linked Lists for Student Borrowing Histories (userId -> SinglyLinkedList)
  public studentHistories = new Map<number, SinglyLinkedList<BorrowRecord>>();

  // C. Doubly Linked Lists for Recently Viewed Books (userId -> DoublyLinkedList)
  public recentlyViewed = new Map<number, DoublyLinkedList<Book>>();

  // D. Stack for Administrative Undo Operations
  public undoStack = new Stack<UndoableAction>(40);

  // E. Queues for Book Reservation Waitlists (bookId -> Queue<Reservation>)
  public reservationQueues = new Map<number, Queue<Reservation>>();

  // F. Circular Queue for Notification Dispatches
  public notificationQueue = new CircularQueue<{ id: number; userId: number; title: string; message: string; timestamp: string }>(16);

  // G. Hash Tables for O(1) Lookups
  public isbnHashTable = new HashTable<string, Book>(37);
  public memberIdHashTable = new HashTable<string, User>(37);

  // H. AVL Tree for Indexed Sorted Catalog
  public titleAVLTree = new AVLTree<string, Book>();

  // I. Priority Queue (Max-Heap) for Overdue Loans
  public overdueHeap = new PriorityQueue<BorrowRecord>();

  // J. Trie for Search Autocomplete
  public searchTrie = new Trie<{ id: number; title: string; author: string; isbn: string }>();

  // K. Graph for Book Recommendations
  public bookGraph = new BookGraph<Book>();

  private isInitialized = false;

  public static getInstance(): LibraryEngine {
    if (!LibraryEngine.instance) {
      LibraryEngine.instance = new LibraryEngine();
    }
    return LibraryEngine.instance;
  }

  /**
   * Loads data from SQLite and populates all 12 DSA instances.
   */
  public initialize(): void {
    if (this.isInitialized) return;
    this.refreshAll();
    this.isInitialized = true;
    console.log('⚡ [LibraryEngine] All 12 DSA structures populated and synchronized with SQLite database.');
  }

  public refreshAll(): void {
    // 1. Clear in-memory structures
    this.booksArray.clear();
    this.studentHistories.clear();
    this.reservationQueues.clear();
    this.isbnHashTable = new HashTable<string, Book>(37);
    this.memberIdHashTable = new HashTable<string, User>(37);
    this.titleAVLTree = new AVLTree<string, Book>();
    this.overdueHeap = new PriorityQueue<BorrowRecord>();
    this.searchTrie = new Trie();
    this.bookGraph = new BookGraph<Book>();

    // 2. Fetch all books with categories
    const books = Database.queryAll<Book>(`
      SELECT b.*, c.name as category_name
      FROM books b
      JOIN categories c ON b.category_id = c.id
      ORDER BY b.id ASC
    `);

    for (const book of books) {
      // A. Dynamic Array
      this.booksArray.push(book);
      // G. Hash Table (ISBN lookup)
      this.isbnHashTable.put(book.isbn, book);
      // H. AVL Tree (Title index)
      this.titleAVLTree.insert(book.title.toLowerCase(), book);
      // J. Trie (Autocomplete indexing for title and author)
      const bookRef = { id: book.id, title: book.title, author: book.author, isbn: book.isbn };
      this.searchTrie.insert(book.title, bookRef);
      this.searchTrie.insert(book.author, bookRef);
      // K. Graph (Add book vertex)
      this.bookGraph.addVertex(book.id, book);
    }

    // Connect Graph Edges based on shared category and authors
    for (let i = 0; i < books.length; i++) {
      for (let j = i + 1; j < books.length; j++) {
        const b1 = books[i];
        const b2 = books[j];
        if (b1.category_id === b2.category_id) {
          this.bookGraph.addEdge(b1.id, b2.id, 5, 'same_category');
        }
        if (b1.author === b2.author) {
          this.bookGraph.addEdge(b1.id, b2.id, 10, 'same_author');
        }
      }
    }

    // 3. Fetch Users
    const users = Database.queryAll<User>('SELECT id, name, email, role, member_id, borrow_limit FROM users');
    for (const u of users) {
      this.memberIdHashTable.put(u.member_id, u);
      this.studentHistories.set(u.id, new SinglyLinkedList<BorrowRecord>());
      if (!this.recentlyViewed.has(u.id)) {
        this.recentlyViewed.set(u.id, new DoublyLinkedList<Book>(10));
      }
    }

    // 4. Fetch Borrow Records & calculate live overdue fines
    const borrows = Database.queryAll<BorrowRecord>(`
      SELECT br.*, b.title as book_title, b.author as book_author, u.name as user_name
      FROM borrow_records br
      JOIN books b ON br.book_id = b.id
      JOIN users u ON br.user_id = u.id
      ORDER BY br.id ASC
    `);

    const now = new Date();
    for (const rec of borrows) {
      // Check overdue status
      const dueDate = new Date(rec.due_date);
      let daysOverdue = 0;
      if (!rec.return_date && now > dueDate) {
        const diffMs = now.getTime() - dueDate.getTime();
        daysOverdue = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        const calculatedFine = Number((daysOverdue * 0.50).toFixed(2)); // $0.50 per day
        
        // Update database if overdue status or fine changed
        if (rec.status !== 'overdue' || rec.fine_amount !== calculatedFine) {
          Database.execute(
            'UPDATE borrow_records SET status = ?, fine_amount = ? WHERE id = ?',
            ['overdue', calculatedFine, rec.id]
          );
          rec.status = 'overdue';
          rec.fine_amount = calculatedFine;
        }
      }
      rec.days_overdue = daysOverdue;

      // B. Singly Linked List (Chronological reading history per student)
      let list = this.studentHistories.get(rec.user_id);
      if (!list) {
        list = new SinglyLinkedList<BorrowRecord>();
        this.studentHistories.set(rec.user_id, list);
      }
      list.append(rec);

      // I. Priority Queue / Max-Heap for Overdue Books (Higher days overdue = higher priority)
      if (rec.status === 'overdue' && !rec.return_date) {
        this.overdueHeap.enqueue(rec, daysOverdue * 10 + rec.fine_amount);
      }
    }

    // Connect Graph Edges based on co-borrowed patterns
    const coBorrowMap = new Map<string, number>();
    for (const u of users) {
      const uBorrows = borrows.filter((b) => b.user_id === u.id);
      for (let i = 0; i < uBorrows.length; i++) {
        for (let j = i + 1; j < uBorrows.length; j++) {
          const key = [Math.min(uBorrows[i].book_id, uBorrows[j].book_id), Math.max(uBorrows[i].book_id, uBorrows[j].book_id)].join('-');
          coBorrowMap.set(key, (coBorrowMap.get(key) || 0) + 1);
        }
      }
    }
    for (const [key, count] of coBorrowMap.entries()) {
      const [id1, id2] = key.split('-').map(Number);
      this.bookGraph.addEdge(id1, id2, count * 8, 'co_borrowed');
    }

    // 5. Reservations (E. Queue waitlists)
    const reservations = Database.queryAll<Reservation>(`
      SELECT r.*, b.title as book_title, u.name as user_name
      FROM reservations r
      JOIN books b ON r.book_id = b.id
      JOIN users u ON r.user_id = u.id
      WHERE r.status = 'pending'
      ORDER BY r.queue_position ASC, r.id ASC
    `);

    for (const res of reservations) {
      let q = this.reservationQueues.get(res.book_id);
      if (!q) {
        q = new Queue<Reservation>();
        this.reservationQueues.set(res.book_id, q);
      }
      q.enqueue(res);
    }

    // 6. Notifications into F. Circular Queue
    const notifs = Database.queryAll<{ id: number; user_id: number; title: string; message: string; created_at: string }>(`
      SELECT * FROM notifications ORDER BY id DESC LIMIT 16
    `);
    for (const n of notifs.reverse()) {
      this.notificationQueue.enqueue({
        id: n.id,
        userId: n.user_id,
        title: n.title,
        message: n.message,
        timestamp: n.created_at,
      }, true);
    }
  }

  // ==================== WORKFLOWS ====================

  /**
   * Borrow a book with validation, transaction, linked list update, and availability reduction.
   */
  public borrowBook(bookId: number, userId: number): { success: boolean; message: string; record?: BorrowRecord } {
    return Database.transaction(() => {
      const book = Database.queryOne<Book>('SELECT * FROM books WHERE id = ?', [bookId]);
      if (!book) return { success: false, message: 'Book not found' };
      if (book.available_copies <= 0) return { success: false, message: 'No copies currently available. You may reserve this book.' };

      const user = Database.queryOne<User>('SELECT * FROM users WHERE id = ?', [userId]);
      if (!user) return { success: false, message: 'User not found' };

      // Check current active borrows
      const activeCount = Database.queryOne<{ count: number }>(`
        SELECT COUNT(*) as count FROM borrow_records
        WHERE user_id = ? AND status IN ('borrowed', 'overdue')
      `, [userId])?.count || 0;

      if (activeCount >= user.borrow_limit) {
        return { success: false, message: `Borrowing limit reached (${user.borrow_limit} books max). Please return a book first.` };
      }

      // Check for unpaid overdue fines > $10
      const totalFines = Database.queryOne<{ sum: number }>(`
        SELECT SUM(fine_amount) as sum FROM borrow_records
        WHERE user_id = ? AND fine_paid = 0
      `, [userId])?.sum || 0;

      if (totalFines > 10.0) {
        return { success: false, message: `Outstanding unpaid fines (\$${totalFines.toFixed(2)}) exceed borrowing allowance (\$10). Clear fines before borrowing.` };
      }

      // Decrement availability
      Database.execute('UPDATE books SET available_copies = available_copies - 1, popularity_score = popularity_score + 1 WHERE id = ?', [bookId]);

      // Calculate dates (14-day borrowing duration)
      const now = new Date();
      const dueDate = new Date(now.getTime() + 14 * 86400000);
      const formatDate = (d: Date) => d.toISOString().split('T')[0];

      const res = Database.execute(`
        INSERT INTO borrow_records (book_id, user_id, issue_date, due_date, status, fine_amount, fine_paid)
        VALUES (?, ?, ?, ?, 'borrowed', 0.0, 0)
      `, [bookId, userId, formatDate(now), formatDate(dueDate)]);

      const newRecord: BorrowRecord = {
        id: Number(res.lastInsertRowid),
        book_id: bookId,
        book_title: book.title,
        book_author: book.author,
        user_id: userId,
        user_name: user.name,
        issue_date: formatDate(now),
        due_date: formatDate(dueDate),
        return_date: null,
        status: 'borrowed',
        fine_amount: 0.0,
        fine_paid: 0,
      };

      // Update Singly Linked List
      let historyList = this.studentHistories.get(userId);
      if (!historyList) {
        historyList = new SinglyLinkedList<BorrowRecord>();
        this.studentHistories.set(userId, historyList);
      }
      historyList.append(newRecord);

      // Refresh in-memory book copy count
      this.refreshAll();

      return { success: true, message: `Successfully borrowed "${book.title}". Due date: ${newRecord.due_date}`, record: newRecord };
    });
  }

  /**
   * Return a book. Automatically calculates overdue fines, increments copies,
   * and fulfills the next pending reservation from the FIFO Queue!
   */
  public returnBook(borrowId: number): { success: boolean; message: string; fineAssessed: number; reservedStudentFulfilled?: string } {
    return Database.transaction(() => {
      const record = Database.queryOne<BorrowRecord>(`
        SELECT br.*, b.title as book_title, u.name as user_name
        FROM borrow_records br
        JOIN books b ON br.book_id = b.id
        JOIN users u ON br.user_id = u.id
        WHERE br.id = ?
      `, [borrowId]);

      if (!record) return { success: false, message: 'Borrow record not found', fineAssessed: 0 };
      if (record.status === 'returned') return { success: false, message: 'Book has already been returned', fineAssessed: 0 };

      const now = new Date();
      const formatDate = (d: Date) => d.toISOString().split('T')[0];
      const returnDateStr = formatDate(now);
      const dueDate = new Date(record.due_date);

      let fine = 0.0;
      if (now > dueDate) {
        const diffMs = now.getTime() - dueDate.getTime();
        const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        fine = Number((days * 0.50).toFixed(2));
      }

      Database.execute(`
        UPDATE borrow_records
        SET return_date = ?, status = 'returned', fine_amount = ?
        WHERE id = ?
      `, [returnDateStr, fine, borrowId]);

      // Push to Undo Stack so admin can revert accidental returns
      this.undoStack.push({
        id: `return-${borrowId}-${Date.now()}`,
        type: 'RETURN_BOOK',
        description: `Returned book "${record.book_title}" for member ${record.user_name}`,
        timestamp: new Date().toLocaleTimeString(),
        previousState: record,
        rollbackPayload: { borrowId, previousStatus: record.status, previousReturnDate: record.return_date },
      });

      // Increment available copies
      Database.execute('UPDATE books SET available_copies = available_copies + 1 WHERE id = ?', [record.book_id]);

      // E. Check FIFO Reservation Waitlist Queue for this book!
      let fulfilledStudent: string | undefined = undefined;
      const resQueue = this.reservationQueues.get(record.book_id);

      if (resQueue && !resQueue.isEmpty()) {
        const nextInQueue = resQueue.dequeue()!;
        
        // Fulfill reservation in database
        Database.execute(`
          UPDATE reservations
          SET status = 'fulfilled'
          WHERE id = ?
        `, [nextInQueue.id]);

        fulfilledStudent = nextInQueue.user_name || `Member #${nextInQueue.user_id}`;

        // Notify student via Circular Queue & SQLite
        const notifMsg = `Good news! Your reserved book "${record.book_title}" has been returned and is now held for you at the front desk.`;
        const nRes = Database.execute(`
          INSERT INTO notifications (user_id, title, message, type)
          VALUES (?, 'Reservation Ready!', ?, 'reservation_available')
        `, [nextInQueue.user_id, notifMsg]);

        this.notificationQueue.enqueue({
          id: Number(nRes.lastInsertRowid),
          userId: nextInQueue.user_id,
          title: 'Reservation Ready!',
          message: notifMsg,
          timestamp: new Date().toISOString(),
        }, true);
      }

      this.refreshAll();

      return {
        success: true,
        message: `Book "${record.book_title}" returned successfully.${fine > 0 ? ` Overdue fine assessed: \$${fine.toFixed(2)}.` : ''}`,
        fineAssessed: fine,
        reservedStudentFulfilled: fulfilledStudent,
      };
    });
  }

  /**
   * Enqueues student into FIFO Reservation Waitlist for an out-of-stock book.
   */
  public reserveBook(bookId: number, userId: number): { success: boolean; message: string; queuePosition?: number } {
    return Database.transaction(() => {
      const book = Database.queryOne<Book>('SELECT * FROM books WHERE id = ?', [bookId]);
      if (!book) return { success: false, message: 'Book not found' };

      const existing = Database.queryOne(`
        SELECT id FROM reservations
        WHERE book_id = ? AND user_id = ? AND status = 'pending'
      `, [bookId, userId]);

      if (existing) {
        return { success: false, message: 'You already have an active pending reservation for this title.' };
      }

      // Determine next queue position
      const highestPos = Database.queryOne<{ maxPos: number }>(`
        SELECT COALESCE(MAX(queue_position), 0) as maxPos
        FROM reservations
        WHERE book_id = ? AND status = 'pending'
      `, [bookId])?.maxPos || 0;

      const newPos = highestPos + 1;
      const today = new Date().toISOString().split('T')[0];

      const res = Database.execute(`
        INSERT INTO reservations (book_id, user_id, reservation_date, queue_position, status)
        VALUES (?, ?, ?, ?, 'pending')
      `, [bookId, userId, today, newPos]);

      const reservationObj: Reservation = {
        id: Number(res.lastInsertRowid),
        book_id: bookId,
        book_title: book.title,
        user_id: userId,
        reservation_date: today,
        queue_position: newPos,
        status: 'pending',
      };

      let q = this.reservationQueues.get(bookId);
      if (!q) {
        q = new Queue<Reservation>();
        this.reservationQueues.set(bookId, q);
      }
      q.enqueue(reservationObj);

      return {
        success: true,
        message: `Successfully reserved "${book.title}". You are #${newPos} in the waitlist.`,
        queuePosition: newPos,
      };
    });
  }

  /**
   * Administrative CRUD with Undo Stack integration.
   */
  public addBook(bookData: Omit<Book, 'id'>, adminUserId: number): { success: boolean; book?: Book; message: string } {
    try {
      const res = Database.execute(`
        INSERT INTO books (title, author, isbn, category_id, publication_year, total_copies, available_copies, shelf_location, publisher, cover_url, description, popularity_score)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        bookData.title,
        bookData.author,
        bookData.isbn,
        bookData.category_id,
        bookData.publication_year,
        bookData.total_copies,
        bookData.available_copies,
        bookData.shelf_location,
        bookData.publisher || 'Academic Press',
        bookData.cover_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80',
        bookData.description,
        0,
      ]);

      const newBook: Book = {
        id: Number(res.lastInsertRowid),
        ...bookData,
      };

      // Push to Undo Stack
      this.undoStack.push({
        id: `add-book-${newBook.id}-${Date.now()}`,
        type: 'CREATE_BOOK',
        description: `Added book "${newBook.title}" (ISBN: ${newBook.isbn})`,
        timestamp: new Date().toLocaleTimeString(),
        previousState: null,
        newState: newBook,
        rollbackPayload: { bookId: newBook.id },
      });

      this.refreshAll();
      return { success: true, book: newBook, message: 'Book created successfully.' };
    } catch (e: any) {
      return { success: false, message: e.message || 'Error creating book.' };
    }
  }

  public updateBook(bookId: number, updates: Partial<Book>, adminUserId: number): { success: boolean; message: string } {
    const prev = Database.queryOne<Book>('SELECT * FROM books WHERE id = ?', [bookId]);
    if (!prev) return { success: false, message: 'Book not found' };

    Database.execute(`
      UPDATE books
      SET title = COALESCE(?, title),
          author = COALESCE(?, author),
          isbn = COALESCE(?, isbn),
          category_id = COALESCE(?, category_id),
          publication_year = COALESCE(?, publication_year),
          total_copies = COALESCE(?, total_copies),
          available_copies = COALESCE(?, available_copies),
          shelf_location = COALESCE(?, shelf_location),
          publisher = COALESCE(?, publisher),
          cover_url = COALESCE(?, cover_url),
          description = COALESCE(?, description)
      WHERE id = ?
    `, [
      updates.title,
      updates.author,
      updates.isbn,
      updates.category_id,
      updates.publication_year,
      updates.total_copies,
      updates.available_copies,
      updates.shelf_location,
      updates.publisher,
      updates.cover_url,
      updates.description,
      bookId,
    ]);

    // Push to Undo Stack
    this.undoStack.push({
      id: `update-book-${bookId}-${Date.now()}`,
      type: 'UPDATE_BOOK',
      description: `Updated book "${prev.title}"`,
      timestamp: new Date().toLocaleTimeString(),
      previousState: prev,
      newState: { ...prev, ...updates },
      rollbackPayload: { bookId, previousBook: prev },
    });

    this.refreshAll();
    return { success: true, message: 'Book updated successfully.' };
  }

  /**
   * Pay/Clear fine on a loan
   */
  public payFine(borrowId: number): { success: boolean; message: string } {
    const loan = Database.queryOne<BorrowRecord>('SELECT * FROM borrow_records WHERE id = ?', [borrowId]);
    if (!loan) return { success: false, message: 'Loan record not found' };

    Database.execute('UPDATE borrow_records SET fine_paid = 1 WHERE id = ?', [borrowId]);
    this.refreshAll();
    return { success: true, message: `Fine of $${Number(loan.fine_amount).toFixed(2)} marked as paid.` };
  }

  /**
   * Member CRUD operations
   */
  public addMember(data: { name: string; email: string; member_id?: string; borrow_limit?: number }): { success: boolean; member?: User; message: string } {
    try {
      const memberId = data.member_id || `LIB-${Math.floor(1000 + Math.random() * 9000)}`;
      const res = Database.execute(`
        INSERT INTO users (name, email, password, role, member_id, borrow_limit)
        VALUES (?, ?, 'default123', 'student', ?, ?)
      `, [data.name.trim(), data.email.trim().toLowerCase(), memberId, data.borrow_limit || 3]);

      const newMember: User = {
        id: Number(res.lastInsertRowid),
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        role: 'student',
        member_id: memberId,
        borrow_limit: data.borrow_limit || 3,
      };

      this.refreshAll();
      return { success: true, member: newMember, message: 'Member registered successfully.' };
    } catch (e: any) {
      return { success: false, message: e.message || 'Error creating member' };
    }
  }

  public updateMember(id: number, data: { name?: string; email?: string; borrow_limit?: number }): { success: boolean; message: string } {
    Database.execute(`
      UPDATE users
      SET name = COALESCE(?, name),
          email = COALESCE(?, email),
          borrow_limit = COALESCE(?, borrow_limit)
      WHERE id = ?
    `, [data.name, data.email, data.borrow_limit, id]);
    this.refreshAll();
    return { success: true, message: 'Member details updated.' };
  }

  public deleteMember(id: number): { success: boolean; message: string } {
    const active = Database.queryOne<{ count: number }>(`
      SELECT COUNT(*) as count FROM borrow_records WHERE user_id = ? AND status IN ('borrowed', 'overdue')
    `, [id])?.count || 0;

    if (active > 0) {
      return { success: false, message: 'Cannot delete member: active book loans exist.' };
    }

    Database.execute('DELETE FROM users WHERE id = ?', [id]);
    this.refreshAll();
    return { success: true, message: 'Member record removed.' };
  }

  public deleteBook(bookId: number, adminUserId: number): { success: boolean; message: string } {
    const prev = Database.queryOne<Book>('SELECT * FROM books WHERE id = ?', [bookId]);
    if (!prev) return { success: false, message: 'Book not found' };

    // Check if currently borrowed
    const activeBorrows = Database.queryOne<{ count: number }>(`
      SELECT COUNT(*) as count FROM borrow_records WHERE book_id = ? AND status IN ('borrowed', 'overdue')
    `, [bookId])?.count || 0;

    if (activeBorrows > 0) {
      return { success: false, message: 'Cannot delete book: Copies are currently checked out by students.' };
    }

    Database.execute('DELETE FROM books WHERE id = ?', [bookId]);

    // Push to Undo Stack
    this.undoStack.push({
      id: `delete-book-${bookId}-${Date.now()}`,
      type: 'DELETE_BOOK',
      description: `Deleted book "${prev.title}" (ISBN: ${prev.isbn})`,
      timestamp: new Date().toLocaleTimeString(),
      previousState: prev,
      rollbackPayload: { restoredBook: prev },
    });

    this.refreshAll();
    return { success: true, message: `Book "${prev.title}" deleted. You can undo this action.` };
  }

  /**
   * Executes Undo of the most recent administrative operation from the Stack!
   */
  public undoLastAction(): { success: boolean; message: string; undoneAction?: UndoableAction } {
    if (this.undoStack.isEmpty()) {
      return { success: false, message: 'No actions to undo.' };
    }

    const action = this.undoStack.pop()!;
    let rollbackSuccess = false;

    if (action.type === 'DELETE_BOOK') {
      const b = action.rollbackPayload.restoredBook;
      Database.execute(`
        INSERT INTO books (id, title, author, isbn, category_id, publication_year, total_copies, available_copies, shelf_location, cover_url, description, popularity_score)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [b.id, b.title, b.author, b.isbn, b.category_id, b.publication_year, b.total_copies, b.available_copies, b.shelf_location, b.cover_url, b.description, b.popularity_score || 0]);
      rollbackSuccess = true;
    } else if (action.type === 'CREATE_BOOK') {
      Database.execute('DELETE FROM books WHERE id = ?', [action.rollbackPayload.bookId]);
      rollbackSuccess = true;
    } else if (action.type === 'UPDATE_BOOK') {
      const b = action.rollbackPayload.previousBook;
      Database.execute(`
        UPDATE books
        SET title = ?, author = ?, isbn = ?, category_id = ?, publication_year = ?,
            total_copies = ?, available_copies = ?, shelf_location = ?, cover_url = ?, description = ?
        WHERE id = ?
      `, [b.title, b.author, b.isbn, b.category_id, b.publication_year, b.total_copies, b.available_copies, b.shelf_location, b.cover_url, b.description, b.id]);
      rollbackSuccess = true;
    } else if (action.type === 'RETURN_BOOK') {
      const { borrowId, previousStatus } = action.rollbackPayload;
      Database.execute('UPDATE borrow_records SET status = ?, return_date = NULL WHERE id = ?', [previousStatus, borrowId]);
      Database.execute('UPDATE books SET available_copies = available_copies - 1 WHERE id = ?', [action.previousState.book_id]);
      rollbackSuccess = true;
    }

    this.refreshAll();
    return {
      success: rollbackSuccess,
      message: `Undone action: ${action.description}`,
      undoneAction: action,
    };
  }

  /**
   * Sort catalogue with selected algorithm and metric benchmark
   */
  public sortBooks(
    sortBy: 'title' | 'year' | 'popularity' | 'available',
    order: 'asc' | 'desc',
    algorithm: 'bubble' | 'insertion' | 'merge' | 'quick'
  ): SortMetrics<Book> {
    const books = this.booksArray.toArray();

    const comparator = (a: Book, b: Book) => {
      let cmp = 0;
      if (sortBy === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortBy === 'year') {
        cmp = a.publication_year - b.publication_year;
      } else if (sortBy === 'popularity') {
        cmp = a.popularity_score - b.popularity_score;
      } else if (sortBy === 'available') {
        cmp = a.available_copies - b.available_copies;
      }
      return order === 'asc' ? cmp : -cmp;
    };

    switch (algorithm) {
      case 'bubble':
        return bubbleSort(books, comparator);
      case 'insertion':
        return insertionSort(books, comparator);
      case 'merge':
        return mergeSort(books, comparator);
      case 'quick':
      default:
        return quickSort(books, comparator);
    }
  }

  /**
   * Record visit to a book in student's Doubly Linked List
   */
  public recordRecentlyViewed(userId: number, bookId: number): void {
    const book = this.isbnHashTable.entries().find((e) => e.value.id === bookId)?.value;
    if (!book) return;

    let list = this.recentlyViewed.get(userId);
    if (!list) {
      list = new DoublyLinkedList<Book>(10);
      this.recentlyViewed.set(userId, list);
    }

    list.visit(book, (a, b) => a.id === b.id);
  }

  /**
   * Returns complete diagnostic state of all 12 DSA instances for the DSA Lab Visualizer!
   */
  public getDSALabSnapshot() {
    return {
      dynamicArray: this.booksArray.getStats(),
      stackUndo: {
        size: this.undoStack.size(),
        isEmpty: this.undoStack.isEmpty(),
        items: this.undoStack.getVisualization(),
      },
      circularQueue: {
        capacity: this.notificationQueue.getCapacity(),
        size: this.notificationQueue.size(),
        slots: this.notificationQueue.getRingVisualization(),
      },
      hashTableISBN: this.isbnHashTable.getDiagnostics(),
      avlTree: {
        size: this.titleAVLTree.size(),
        height: this.titleAVLTree.getTreeHeight(),
        tree: this.titleAVLTree.getVisualizationTree(),
      },
      priorityQueueOverdue: this.overdueHeap.getVisualization(),
      trie: {
        totalWords: this.searchTrie.size(),
        tree: this.searchTrie.getVisualizationTree(3),
      },
      graph: this.bookGraph.getGraphVisualization(),
      reservationQueuesSummary: Array.from(this.reservationQueues.entries()).map(([bookId, q]) => ({
        bookId,
        size: q.size(),
        waitingList: q.getVisualization(),
      })),
    };
  }
}
