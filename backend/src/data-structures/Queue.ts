/**
 * Queue.ts
 * Custom implementation of a FIFO Queue data structure.
 * 
 * ShelfWise Application:
 * Implements the Reservation Waiting List for out-of-stock books.
 * When a book copy is returned, the student at the front of the queue
 * is automatically allocated the book.
 */

class QueueNode<T> {
  public value: T;
  public next: QueueNode<T> | null = null;

  constructor(value: T) {
    this.value = value;
  }
}

export class Queue<T> {
  private head: QueueNode<T> | null = null;
  private tail: QueueNode<T> | null = null;
  private count: number = 0;

  /**
   * Adds an item to the end of the queue.
   * Time Complexity: O(1)
   */
  public enqueue(item: T): void {
    const node = new QueueNode(item);
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      if (this.tail) {
        this.tail.next = node;
      }
      this.tail = node;
    }
    this.count++;
  }

  /**
   * Removes and returns the item at the front of the queue.
   * Time Complexity: O(1)
   */
  public dequeue(): T | undefined {
    if (!this.head) return undefined;
    const value = this.head.value;
    this.head = this.head.next;
    if (!this.head) {
      this.tail = null;
    }
    this.count--;
    return value;
  }

  /**
   * Inspects the item at the front without removing it.
   * Time Complexity: O(1)
   */
  public front(): T | undefined {
    return this.head ? this.head.value : undefined;
  }

  public isEmpty(): boolean {
    return this.count === 0;
  }

  public size(): number {
    return this.count;
  }

  public toArray(): T[] {
    const list: T[] = [];
    let curr = this.head;
    while (curr) {
      list.push(curr.value);
      curr = curr.next;
    }
    return list;
  }

  public removeBy(predicate: (item: T) => boolean): boolean {
    if (!this.head) return false;

    if (predicate(this.head.value)) {
      this.dequeue();
      return true;
    }

    let curr = this.head;
    while (curr.next && !predicate(curr.next.value)) {
      curr = curr.next;
    }

    if (curr.next) {
      if (curr.next === this.tail) {
        this.tail = curr;
      }
      curr.next = curr.next.next;
      this.count--;
      return true;
    }

    return false;
  }

  /**
   * Visualizer structure for DSA Lab
   */
  public getVisualization(): Array<{
    position: number;
    data: T;
    isFront: boolean;
    isRear: boolean;
  }> {
    const result = [];
    let curr = this.head;
    let pos = 1;
    while (curr) {
      result.push({
        position: pos,
        data: curr.value,
        isFront: curr === this.head,
        isRear: curr === this.tail,
      });
      pos++;
      curr = curr.next;
    }
    return result;
  }
}
