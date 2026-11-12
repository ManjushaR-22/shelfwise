/**
 * SinglyLinkedList.ts
 * Custom implementation of a Singly Linked List data structure.
 * 
 * ShelfWise Application:
 * Maintains each student's chronological borrowing history.
 * Each node represents a borrowing transaction containing book info,
 * issue date, due date, return date, and fine status.
 */

export class SinglyLinkedListNode<T> {
  public data: T;
  public next: SinglyLinkedListNode<T> | null;

  constructor(data: T, next: SinglyLinkedListNode<T> | null = null) {
    this.data = data;
    this.next = next;
  }
}

export class SinglyLinkedList<T> {
  private head: SinglyLinkedListNode<T> | null = null;
  private tail: SinglyLinkedListNode<T> | null = null;
  private count: number = 0;

  /**
   * Appends node to the tail. O(1) with tail pointer
   */
  public append(data: T): void {
    const newNode = new SinglyLinkedListNode(data);
    if (!this.head) {
      this.head = newNode;
      this.tail = newNode;
    } else {
      if (this.tail) {
        this.tail.next = newNode;
      }
      this.tail = newNode;
    }
    this.count++;
  }

  /**
   * Prepends node to the head. O(1)
   */
  public prepend(data: T): void {
    const newNode = new SinglyLinkedListNode(data, this.head);
    this.head = newNode;
    if (!this.tail) {
      this.tail = newNode;
    }
    this.count++;
  }

  /**
   * Deletes the first node matching the predicate. O(n)
   */
  public deleteBy(predicate: (item: T) => boolean): boolean {
    if (!this.head) return false;

    if (predicate(this.head.data)) {
      this.head = this.head.next;
      if (!this.head) this.tail = null;
      this.count--;
      return true;
    }

    let current = this.head;
    while (current.next && !predicate(current.next.data)) {
      current = current.next;
    }

    if (current.next) {
      if (current.next === this.tail) {
        this.tail = current;
      }
      current.next = current.next.next;
      this.count--;
      return true;
    }

    return false;
  }

  public find(predicate: (item: T) => boolean): T | null {
    let current = this.head;
    while (current) {
      if (predicate(current.data)) {
        return current.data;
      }
      current = current.next;
    }
    return null;
  }

  public size(): number {
    return this.count;
  }

  public isEmpty(): boolean {
    return this.count === 0;
  }

  public getHead(): SinglyLinkedListNode<T> | null {
    return this.head;
  }

  public toArray(): T[] {
    const result: T[] = [];
    let current = this.head;
    while (current) {
      result.push(current.data);
      current = current.next;
    }
    return result;
  }

  /**
   * Returns a serializable chain representation for the DSA Lab visualizer
   */
  public getVisualizationChain(): Array<{ id: number; data: T; hasNext: boolean }> {
    const chain: Array<{ id: number; data: T; hasNext: boolean }> = [];
    let current = this.head;
    let index = 0;
    while (current) {
      chain.push({
        id: index++,
        data: current.data,
        hasNext: current.next !== null,
      });
      current = current.next;
    }
    return chain;
  }

  public clear(): void {
    this.head = null;
    this.tail = null;
    this.count = 0;
  }
}
