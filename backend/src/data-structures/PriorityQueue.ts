/**
 * PriorityQueue.ts
 * Custom implementation of a Max-Heap / Priority Queue data structure.
 * 
 * ShelfWise Application:
 * Prioritizes overdue books and urgent library notifications.
 * Items with highest overdue days or fine urgency are processed first.
 */

export interface PriorityItem<T> {
  item: T;
  priority: number; // Higher number = higher priority
  timestamp: number;
}

export class PriorityQueue<T> {
  private heap: PriorityItem<T>[] = [];

  private parentIndex(i: number): number {
    return Math.floor((i - 1) / 2);
  }

  private leftChildIndex(i: number): number {
    return 2 * i + 1;
  }

  private rightChildIndex(i: number): number {
    return 2 * i + 2;
  }

  private swap(i: number, j: number): void {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
  }

  /**
   * Restores heap property upwards.
   * Time Complexity: O(log n)
   */
  private heapifyUp(index: number): void {
    let curr = index;
    while (
      curr > 0 &&
      this.heap[curr].priority > this.heap[this.parentIndex(curr)].priority
    ) {
      const parent = this.parentIndex(curr);
      this.swap(curr, parent);
      curr = parent;
    }
  }

  /**
   * Restores heap property downwards.
   * Time Complexity: O(log n)
   */
  private heapifyDown(index: number): void {
    let largest = index;
    const left = this.leftChildIndex(index);
    const right = this.rightChildIndex(index);

    if (
      left < this.heap.length &&
      this.heap[left].priority > this.heap[largest].priority
    ) {
      largest = left;
    }

    if (
      right < this.heap.length &&
      this.heap[right].priority > this.heap[largest].priority
    ) {
      largest = right;
    }

    if (largest !== index) {
      this.swap(index, largest);
      this.heapifyDown(largest);
    }
  }

  /**
   * Inserts an element with a given priority.
   * Time Complexity: O(log n)
   */
  public enqueue(item: T, priority: number): void {
    const node: PriorityItem<T> = {
      item,
      priority,
      timestamp: Date.now(),
    };
    this.heap.push(node);
    this.heapifyUp(this.heap.length - 1);
  }

  /**
   * Extracts the element with the maximum priority.
   * Time Complexity: O(log n)
   */
  public dequeue(): PriorityItem<T> | undefined {
    if (this.heap.length === 0) return undefined;
    if (this.heap.length === 1) return this.heap.pop();

    const max = this.heap[0];
    this.heap[0] = this.heap.pop()!;
    this.heapifyDown(0);
    return max;
  }

  public peek(): PriorityItem<T> | undefined {
    return this.heap[0];
  }

  public size(): number {
    return this.heap.length;
  }

  public isEmpty(): boolean {
    return this.heap.length === 0;
  }

  public toArray(): PriorityItem<T>[] {
    return [...this.heap];
  }

  /**
   * Visualizer representation for Heap tree & Array views
   */
  public getVisualization(): {
    array: Array<{ index: number; priority: number; item: T; leftChild?: number; rightChild?: number }>;
    tree: any;
  } {
    const array = this.heap.map((h, i) => {
      const l = this.leftChildIndex(i);
      const r = this.rightChildIndex(i);
      return {
        index: i,
        priority: h.priority,
        item: h.item,
        leftChild: l < this.heap.length ? l : undefined,
        rightChild: r < this.heap.length ? r : undefined,
      };
    });

    const buildTree = (idx: number): any => {
      if (idx >= this.heap.length) return null;
      return {
        index: idx,
        priority: this.heap[idx].priority,
        item: this.heap[idx].item,
        left: buildTree(this.leftChildIndex(idx)),
        right: buildTree(this.rightChildIndex(idx)),
      };
    };

    return {
      array,
      tree: buildTree(0),
    };
  }
}
