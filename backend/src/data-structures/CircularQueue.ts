/**
 * CircularQueue.ts
 * Custom implementation of a fixed-capacity Ring Buffer / Circular Queue.
 * 
 * ShelfWise Application:
 * Manages recurring library notification dispatches and scheduled background tasks
 * (e.g., due date alerts, overdue fee notifications).
 * Demonstrates modular slot arithmetic: (rear + 1) % capacity.
 */

export class CircularQueue<T> {
  private buffer: (T | null)[];
  private capacity: number;
  private head: number; // front index
  private tail: number; // rear index
  private count: number;

  constructor(capacity: number = 10) {
    this.capacity = capacity;
    this.buffer = new Array<T | null>(capacity).fill(null);
    this.head = 0;
    this.tail = -1;
    this.count = 0;
  }

  /**
   * Enqueues an element.
   * If full, overwrites oldest (or returns false if strict mode).
   * Time Complexity: O(1)
   */
  public enqueue(element: T, overwriteIfFull: boolean = false): boolean {
    if (this.isFull()) {
      if (!overwriteIfFull) return false;
      // Overwrite oldest: advance head
      this.head = (this.head + 1) % this.capacity;
      this.count--;
    }

    this.tail = (this.tail + 1) % this.capacity;
    this.buffer[this.tail] = element;
    this.count++;
    return true;
  }

  /**
   * Dequeues an element from head.
   * Time Complexity: O(1)
   */
  public dequeue(): T | null {
    if (this.isEmpty()) return null;

    const value = this.buffer[this.head];
    this.buffer[this.head] = null;
    this.head = (this.head + 1) % this.capacity;
    this.count--;
    return value;
  }

  public front(): T | null {
    if (this.isEmpty()) return null;
    return this.buffer[this.head];
  }

  public isFull(): boolean {
    return this.count === this.capacity;
  }

  public isEmpty(): boolean {
    return this.count === 0;
  }

  public size(): number {
    return this.count;
  }

  public getCapacity(): number {
    return this.capacity;
  }

  public toArray(): T[] {
    const result: T[] = [];
    if (this.isEmpty()) return result;

    let idx = this.head;
    for (let i = 0; i < this.count; i++) {
      if (this.buffer[idx] !== null) {
        result.push(this.buffer[idx] as T);
      }
      idx = (idx + 1) % this.capacity;
    }
    return result;
  }

  /**
   * Returns complete slot ring state for the DSA Lab circular visualizer
   */
  public getRingVisualization(): Array<{
    slotIndex: number;
    value: T | null;
    isHead: boolean;
    isTail: boolean;
    isOccupied: boolean;
  }> {
    return this.buffer.map((val, idx) => ({
      slotIndex: idx,
      value: val,
      isHead: this.count > 0 && idx === this.head,
      isTail: this.count > 0 && idx === this.tail,
      isOccupied: val !== null,
    }));
  }
}
