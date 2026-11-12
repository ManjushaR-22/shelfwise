/**
 * Stack.ts
 * Custom implementation of a LIFO Stack data structure.
 * 
 * ShelfWise Application:
 * Implements the administrative Undo feature. Every destructive or state-altering
 * action by an admin pushes a rollback command onto this stack.
 */

export interface UndoableAction {
  id: string;
  type: 'DELETE_BOOK' | 'UPDATE_BOOK' | 'CREATE_BOOK' | 'ISSUE_BOOK' | 'RETURN_BOOK';
  description: string;
  timestamp: string;
  previousState: any;
  newState?: any;
  rollbackPayload: any;
}

export class Stack<T> {
  private items: T[] = [];
  private maxSize: number;

  constructor(maxSize: number = 50) {
    this.maxSize = maxSize;
  }

  /**
   * Pushes an item onto the top of the stack.
   * Time Complexity: O(1)
   */
  public push(item: T): void {
    if (this.items.length >= this.maxSize) {
      // Remove oldest item from bottom to maintain bounded history
      this.items.shift();
    }
    this.items.push(item);
  }

  /**
   * Pops and returns the top item from the stack.
   * Time Complexity: O(1)
   */
  public pop(): T | undefined {
    return this.items.pop();
  }

  /**
   * Peeks at the top item without removing it.
   * Time Complexity: O(1)
   */
  public peek(): T | undefined {
    if (this.items.length === 0) return undefined;
    return this.items[this.items.length - 1];
  }

  public isEmpty(): boolean {
    return this.items.length === 0;
  }

  public size(): number {
    return this.items.length;
  }

  public clear(): void {
    this.items = [];
  }

  /**
   * Returns items from top to bottom (LIFO order)
   */
  public toArray(): T[] {
    return [...this.items].reverse();
  }

  /**
   * Visualizer representation for DSA Lab
   */
  public getVisualization(): Array<{ index: number; data: T; isTop: boolean }> {
    return this.items.map((item, idx) => ({
      index: idx,
      data: item,
      isTop: idx === this.items.length - 1,
    })).reverse();
  }
}
