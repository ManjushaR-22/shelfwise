/**
 * DynamicArray.ts
 * Custom implementation of a resizable array data structure.
 * 
 * ShelfWise Application:
 * Used for maintaining and traversing the in-memory book inventory collection,
 * demonstrating doubling capacity on overflow and halving on underflow.
 */

export class DynamicArray<T> {
  private items: (T | undefined)[];
  private capacity: number;
  private count: number;

  constructor(initialCapacity: number = 8) {
    this.capacity = Math.max(initialCapacity, 2);
    this.items = new Array(this.capacity);
    this.count = 0;
  }

  /**
   * Resizes internal array to newCapacity
   * Time Complexity: O(n)
   */
  private resize(newCapacity: number): void {
    const newItems = new Array<T | undefined>(newCapacity);
    for (let i = 0; i < this.count; i++) {
      newItems[i] = this.items[i];
    }
    this.items = newItems;
    this.capacity = newCapacity;
  }

  /**
   * Appends an element to the end.
   * Amortized O(1), Worst O(n) when resizing.
   */
  public push(element: T): void {
    if (this.count === this.capacity) {
      this.resize(this.capacity * 2);
    }
    this.items[this.count] = element;
    this.count++;
  }

  /**
   * Removes and returns the last element.
   * Amortized O(1)
   */
  public pop(): T | undefined {
    if (this.count === 0) return undefined;
    const item = this.items[this.count - 1];
    this.items[this.count - 1] = undefined;
    this.count--;

    // Shrink if size drops to 1/4 of capacity
    if (this.count > 0 && this.count <= Math.floor(this.capacity / 4) && this.capacity > 8) {
      this.resize(Math.max(8, Math.floor(this.capacity / 2)));
    }

    return item;
  }

  /**
   * Inserts an element at a specific index.
   * Shifts elements right. O(n)
   */
  public insertAt(index: number, element: T): void {
    if (index < 0 || index > this.count) {
      throw new Error(`Index ${index} out of bounds (0..${this.count})`);
    }
    if (this.count === this.capacity) {
      this.resize(this.capacity * 2);
    }
    for (let i = this.count; i > index; i--) {
      this.items[i] = this.items[i - 1];
    }
    this.items[index] = element;
    this.count++;
  }

  /**
   * Deletes an element at index.
   * Shifts elements left. O(n)
   */
  public deleteAt(index: number): T | undefined {
    if (index < 0 || index >= this.count) {
      return undefined;
    }
    const removed = this.items[index];
    for (let i = index; i < this.count - 1; i++) {
      this.items[i] = this.items[i + 1];
    }
    this.items[this.count - 1] = undefined;
    this.count--;

    if (this.count > 0 && this.count <= Math.floor(this.capacity / 4) && this.capacity > 8) {
      this.resize(Math.max(8, Math.floor(this.capacity / 2)));
    }

    return removed;
  }

  /**
   * Retrieves element at index.
   * Time Complexity: O(1)
   */
  public get(index: number): T | undefined {
    if (index < 0 || index >= this.count) return undefined;
    return this.items[index];
  }

  /**
   * Updates element at index.
   * Time Complexity: O(1)
   */
  public set(index: number, element: T): void {
    if (index < 0 || index >= this.count) {
      throw new Error(`Index ${index} out of bounds`);
    }
    this.items[index] = element;
  }

  public size(): number {
    return this.count;
  }

  public getCapacity(): number {
    return this.capacity;
  }

  public isEmpty(): boolean {
    return this.count === 0;
  }

  public toArray(): T[] {
    const result: T[] = [];
    for (let i = 0; i < this.count; i++) {
      if (this.items[i] !== undefined) {
        result.push(this.items[i] as T);
      }
    }
    return result;
  }

  public findIndex(predicate: (item: T) => boolean): number {
    for (let i = 0; i < this.count; i++) {
      if (predicate(this.items[i] as T)) return i;
    }
    return -1;
  }

  public clear(): void {
    this.items = new Array(8);
    this.capacity = 8;
    this.count = 0;
  }

  /**
   * Diagnostic stats for DSA Lab Visualizer
   */
  public getStats() {
    return {
      size: this.count,
      capacity: this.capacity,
      loadFactor: Number((this.count / this.capacity).toFixed(2)),
      rawSlots: this.items.map((item, idx) => ({
        index: idx,
        isFilled: idx < this.count,
        value: item !== undefined ? item : null,
      })),
    };
  }
}
