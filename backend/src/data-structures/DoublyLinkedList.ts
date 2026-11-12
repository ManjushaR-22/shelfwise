/**
 * DoublyLinkedList.ts
 * Custom implementation of a Doubly Linked List data structure.
 * 
 * ShelfWise Application:
 * Maintains a student's recently viewed books session history,
 * allowing bidirectional navigation ("Back" and "Forward" browsing).
 */

export class DoublyLinkedListNode<T> {
  public data: T;
  public prev: DoublyLinkedListNode<T> | null;
  public next: DoublyLinkedListNode<T> | null;

  constructor(
    data: T,
    prev: DoublyLinkedListNode<T> | null = null,
    next: DoublyLinkedListNode<T> | null = null
  ) {
    this.data = data;
    this.prev = prev;
    this.next = next;
  }
}

export class DoublyLinkedList<T> {
  private head: DoublyLinkedListNode<T> | null = null;
  private tail: DoublyLinkedListNode<T> | null = null;
  private current: DoublyLinkedListNode<T> | null = null;
  private count: number = 0;
  private maxCapacity: number;

  constructor(maxCapacity: number = 20) {
    this.maxCapacity = maxCapacity;
  }

  /**
   * Appends or visits a book item.
   * If already at current, moves forward.
   * Evicts head if exceeds maxCapacity.
   */
  public visit(data: T, keyComparator?: (a: T, b: T) => boolean): void {
    // If element already exists, remove it first to place at recent tail
    if (keyComparator) {
      this.removeBy((item) => keyComparator(item, data));
    }

    const newNode = new DoublyLinkedListNode<T>(data);
    if (!this.head) {
      this.head = newNode;
      this.tail = newNode;
      this.current = newNode;
    } else {
      newNode.prev = this.tail;
      if (this.tail) {
        this.tail.next = newNode;
      }
      this.tail = newNode;
      this.current = newNode;
    }
    this.count++;

    // Evict oldest if exceeding capacity
    if (this.count > this.maxCapacity) {
      this.removeHead();
    }
  }

  public removeHead(): T | null {
    if (!this.head) return null;
    const removedData = this.head.data;
    if (this.head === this.tail) {
      this.head = null;
      this.tail = null;
      this.current = null;
    } else {
      this.head = this.head.next;
      if (this.head) {
        this.head.prev = null;
      }
    }
    this.count--;
    return removedData;
  }

  public removeBy(predicate: (item: T) => boolean): boolean {
    let curr = this.head;
    while (curr) {
      if (predicate(curr.data)) {
        if (curr === this.head) {
          this.head = curr.next;
          if (this.head) this.head.prev = null;
        } else if (curr === this.tail) {
          this.tail = curr.prev;
          if (this.tail) this.tail.next = null;
        } else {
          if (curr.prev) curr.prev.next = curr.next;
          if (curr.next) curr.next.prev = curr.prev;
        }

        if (this.current === curr) {
          this.current = curr.prev || curr.next || this.head;
        }

        this.count--;
        return true;
      }
      curr = curr.next;
    }
    return false;
  }

  /**
   * Navigate backwards in history (Back button).
   */
  public goBack(): T | null {
    if (this.current && this.current.prev) {
      this.current = this.current.prev;
      return this.current.data;
    }
    return null;
  }

  /**
   * Navigate forward in history (Forward button).
   */
  public goForward(): T | null {
    if (this.current && this.current.next) {
      this.current = this.current.next;
      return this.current.data;
    }
    return null;
  }

  public getCurrent(): T | null {
    return this.current ? this.current.data : null;
  }

  public canGoBack(): boolean {
    return this.current !== null && this.current.prev !== null;
  }

  public canGoForward(): boolean {
    return this.current !== null && this.current.next !== null;
  }

  public size(): number {
    return this.count;
  }

  public toArray(): T[] {
    const list: T[] = [];
    let curr = this.head;
    while (curr) {
      list.push(curr.data);
      curr = curr.next;
    }
    return list;
  }

  /**
   * Serialization for DSA Lab visualizer
   */
  public getVisualizationChain(): Array<{
    id: number;
    data: T;
    isCurrent: boolean;
    hasPrev: boolean;
    hasNext: boolean;
  }> {
    const result = [];
    let curr = this.head;
    let idx = 0;
    while (curr) {
      result.push({
        id: idx++,
        data: curr.data,
        isCurrent: curr === this.current,
        hasPrev: curr.prev !== null,
        hasNext: curr.next !== null,
      });
      curr = curr.next;
    }
    return result;
  }
}
