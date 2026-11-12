/**
 * api.ts
 * Centralized API client for communicating with the ShelfWise Express backend.
 */

import { Book, User, Category, BorrowRecord, Reservation, SortMetrics, DSALabSnapshot } from '../types';

const API_BASE = '/api';

export const api = {
  // Auth
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Login failed');
    return res.json();
  },

  async register(name: string, email: string, password: string): Promise<{ user: User; token: string }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Registration failed');
    return res.json();
  },

  async getDemoAccounts(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/auth/demo-accounts`);
    return res.json();
  },

  // Books
  async getBooks(params: {
    category?: string;
    search?: string;
    sortBy?: 'title' | 'year' | 'popularity' | 'available';
    order?: 'asc' | 'desc';
    algorithm?: 'bubble' | 'insertion' | 'merge' | 'quick';
  } = {}): Promise<{ books: Book[]; total: number; metrics: SortMetrics }> {
    const query = new URLSearchParams();
    if (params.category) query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    if (params.sortBy) query.append('sortBy', params.sortBy);
    if (params.order) query.append('order', params.order);
    if (params.algorithm) query.append('algorithm', params.algorithm);

    const res = await fetch(`${API_BASE}/books?${query.toString()}`);
    return res.json();
  },

  async getBookById(id: number, userId?: number): Promise<Book> {
    const query = userId ? `?userId=${userId}` : '';
    const res = await fetch(`${API_BASE}/books/${id}${query}`);
    if (!res.ok) throw new Error('Failed to load book');
    return res.json();
  },

  async getCategories(): Promise<Category[]> {
    const res = await fetch(`${API_BASE}/books/categories`);
    return res.json();
  },

  async searchAutocomplete(query: string): Promise<Array<{ word: string; payload: any }>> {
    const res = await fetch(`${API_BASE}/books/autocomplete?q=${encodeURIComponent(query)}`);
    return res.json();
  },

  async lookupISBN(isbn: string): Promise<{ book: Book; dataStructure: string; lookupComplexity: string }> {
    const res = await fetch(`${API_BASE}/books/isbn/${encodeURIComponent(isbn)}`);
    if (!res.ok) throw new Error('ISBN not found in Hash Table');
    return res.json();
  },

  async getRecommendations(bookId: number): Promise<{
    algorithm: string;
    recommendations: Array<{ book: Book; score: number; reason: string }>;
  }> {
    const res = await fetch(`${API_BASE}/books/${bookId}/recommendations`);
    return res.json();
  },

  async addBook(bookData: Partial<Book>, adminUserId: number): Promise<{ success: boolean; book: Book; message: string }> {
    const res = await fetch(`${API_BASE}/books`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...bookData, adminUserId }),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed to add book');
    return res.json();
  },

  async updateBook(id: number, updates: Partial<Book>, adminUserId: number): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/books/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...updates, adminUserId }),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed to update book');
    return res.json();
  },

  async deleteBook(id: number, adminUserId: number): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/books/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminUserId }),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed to delete book');
    return res.json();
  },

  // Borrow & Return
  async issueBook(bookId: number, userId: number): Promise<{ success: boolean; message: string; record: BorrowRecord }> {
    const res = await fetch(`${API_BASE}/borrow/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId, userId }),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed to issue book');
    return res.json();
  },

  async returnBook(borrowId: number): Promise<{
    success: boolean;
    message: string;
    fineAssessed: number;
    reservedStudentFulfilled?: string;
  }> {
    const res = await fetch(`${API_BASE}/borrow/return/${borrowId}`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed to return book');
    return res.json();
  },

  async getStudentHistory(userId: number): Promise<{
    records: BorrowRecord[];
    chain: Array<{ id: number; data: BorrowRecord; hasNext: boolean }>;
    size: number;
  }> {
    const res = await fetch(`${API_BASE}/borrow/history/${userId}`);
    return res.json();
  },

  async getStudentActiveLoans(userId: number): Promise<BorrowRecord[]> {
    const res = await fetch(`${API_BASE}/borrow/active/${userId}`);
    return res.json();
  },

  async getRecentlyViewed(userId: number): Promise<{
    books: Book[];
    chain: any[];
    canGoBack: boolean;
    canGoForward: boolean;
    current: Book | null;
  }> {
    const res = await fetch(`${API_BASE}/borrow/recently-viewed/${userId}`);
    return res.json();
  },

  async navigateRecentlyViewed(userId: number, direction: 'back' | 'forward'): Promise<any> {
    const res = await fetch(`${API_BASE}/borrow/recently-viewed/${userId}/navigate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ direction }),
    });
    return res.json();
  },

  async getOverdueRecords(): Promise<{
    totalOverdue: number;
    overdueRecords: BorrowRecord[];
    priorityQueueSnapshot: any;
  }> {
    const res = await fetch(`${API_BASE}/borrow/overdue`);
    return res.json();
  },

  // Reservations
  async reserveBook(bookId: number, userId: number): Promise<{
    success: boolean;
    message: string;
    queuePosition: number;
  }> {
    const res = await fetch(`${API_BASE}/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId, userId }),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed to reserve book');
    return res.json();
  },

  async getStudentReservations(userId: number): Promise<Reservation[]> {
    const res = await fetch(`${API_BASE}/reservations/student/${userId}`);
    return res.json();
  },

  async getAllReservations(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/reservations`);
    return res.json();
  },

  async cancelReservation(id: number): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/reservations/${id}`, { method: 'DELETE' });
    return res.json();
  },

  async getBookWaitlist(bookId: number): Promise<any> {
    const res = await fetch(`${API_BASE}/reservations/book/${bookId}`);
    return res.json();
  },

  async payFine(borrowId: number): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/borrow/pay-fine/${borrowId}`, { method: 'POST' });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed to pay fine');
    return res.json();
  },

  async getIssuedLoans(): Promise<BorrowRecord[]> {
    const res = await fetch(`${API_BASE}/borrow/issued`);
    return res.json();
  },

  // Members
  async getMembers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/members`);
    return res.json();
  },

  async getMemberDetails(id: number): Promise<any> {
    const res = await fetch(`${API_BASE}/members/${id}/details`);
    if (!res.ok) throw new Error('Failed to load member profile');
    return res.json();
  },

  async addMember(data: { name: string; email: string; member_id?: string; borrow_limit?: number }): Promise<{ success: boolean; member: User; message: string }> {
    const res = await fetch(`${API_BASE}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed to register member');
    return res.json();
  },

  async updateMember(id: number, data: { name?: string; email?: string; borrow_limit?: number }): Promise<any> {
    const res = await fetch(`${API_BASE}/members/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed to update member');
    return res.json();
  },

  async deleteMember(id: number): Promise<any> {
    const res = await fetch(`${API_BASE}/members/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Failed to remove member');
    return res.json();
  },

  async lookupMemberId(memberId: string): Promise<{ user: User; lookupComplexity?: string }> {
    const res = await fetch(`${API_BASE}/members/lookup/${encodeURIComponent(memberId)}`);
    if (!res.ok) throw new Error('Member ID not found');
    return res.json();
  },

  async updateMemberLimit(userId: number, borrowLimit: number): Promise<any> {
    const res = await fetch(`${API_BASE}/members/${userId}/limit`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ borrowLimit }),
    });
    return res.json();
  },

  // Reports
  async getReports(): Promise<any> {
    const res = await fetch(`${API_BASE}/reports/statistics`);
    return res.json();
  },

  // DSA Lab
  async getDSASnapshot(): Promise<DSALabSnapshot> {
    const res = await fetch(`${API_BASE}/dsa/snapshot`);
    return res.json();
  },

  async undoLastAction(): Promise<any> {
    const res = await fetch(`${API_BASE}/dsa/stack/undo`, { method: 'POST' });
    return res.json();
  },

  async enqueueCircularNotification(title: string, message: string): Promise<any> {
    const res = await fetch(`${API_BASE}/dsa/circular-queue/enqueue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, message }),
    });
    return res.json();
  },

  async dequeueCircularNotification(): Promise<any> {
    const res = await fetch(`${API_BASE}/dsa/circular-queue/dequeue`, { method: 'POST' });
    return res.json();
  },

  async searchAVL(title: string): Promise<any> {
    const res = await fetch(`${API_BASE}/dsa/avl/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    return res.json();
  },

  async runSortingBenchmark(sampleSize: number, distribution: string): Promise<any> {
    const res = await fetch(`${API_BASE}/dsa/benchmark/sort`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sampleSize, distribution }),
    });
    return res.json();
  },

  async runSearchBenchmark(sampleSize: number): Promise<any> {
    const res = await fetch(`${API_BASE}/dsa/benchmark/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sampleSize }),
    });
    return res.json();
  },
};
