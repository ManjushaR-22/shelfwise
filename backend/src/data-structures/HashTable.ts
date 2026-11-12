/**
 * HashTable.ts
 * Custom implementation of a Hash Table with Separate Chaining for collision resolution.
 * 
 * ShelfWise Application:
 * Provides instant O(1) lookups for:
 * 1. Book records indexed by ISBN
 * 2. Member records indexed by Member ID
 */

interface HashEntry<K, V> {
  key: K;
  value: V;
  next?: HashEntry<K, V>;
}

export class HashTable<K extends string | number, V> {
  private buckets: (HashEntry<K, V> | undefined)[];
  private capacity: number;
  private count: number = 0;
  private readonly maxLoadFactor = 0.75;

  constructor(initialCapacity: number = 17) {
    // Prime number capacity for better distribution
    this.capacity = initialCapacity;
    this.buckets = new Array(this.capacity);
  }

  /**
   * Polynomial rolling hash function.
   * Uses prime multiplier 31.
   */
  private hash(key: K): number {
    const strKey = String(key);
    let hashVal = 0;
    const prime = 31;
    for (let i = 0; i < strKey.length; i++) {
      hashVal = (hashVal * prime + strKey.charCodeAt(i)) % this.capacity;
    }
    return Math.abs(hashVal);
  }

  /**
   * Rehashes all elements when load factor exceeds threshold.
   */
  private resize(newCapacity: number): void {
    const oldBuckets = this.buckets;
    this.capacity = newCapacity;
    this.buckets = new Array(this.capacity);
    this.count = 0;

    for (let i = 0; i < oldBuckets.length; i++) {
      let entry = oldBuckets[i];
      while (entry) {
        this.put(entry.key, entry.value);
        entry = entry.next;
      }
    }
  }

  /**
   * Inserts or updates key-value pair.
   * Average: O(1), Worst: O(n)
   */
  public put(key: K, value: V): void {
    if (this.count / this.capacity >= this.maxLoadFactor) {
      this.resize(this.capacity * 2 + 1);
    }

    const index = this.hash(key);
    let current = this.buckets[index];

    // If bucket is empty, place directly
    if (!current) {
      this.buckets[index] = { key, value };
      this.count++;
      return;
    }

    // Traverse chain to check for existing key or append
    while (current) {
      if (current.key === key) {
        current.value = value; // update
        return;
      }
      if (!current.next) {
        current.next = { key, value }; // chain
        this.count++;
        return;
      }
      current = current.next;
    }
  }

  /**
   * Retrieves value by key.
   * Average: O(1)
   */
  public get(key: K): V | undefined {
    const index = this.hash(key);
    let current = this.buckets[index];
    while (current) {
      if (current.key === key) {
        return current.value;
      }
      current = current.next;
    }
    return undefined;
  }

  /**
   * Removes entry by key.
   * Average: O(1)
   */
  public remove(key: K): boolean {
    const index = this.hash(key);
    let current = this.buckets[index];
    let prev: HashEntry<K, V> | undefined = undefined;

    while (current) {
      if (current.key === key) {
        if (!prev) {
          this.buckets[index] = current.next;
        } else {
          prev.next = current.next;
        }
        this.count--;
        return true;
      }
      prev = current;
      current = current.next;
    }
    return false;
  }

  public has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  public size(): number {
    return this.count;
  }

  public getCapacity(): number {
    return this.capacity;
  }

  public entries(): Array<{ key: K; value: V }> {
    const list: Array<{ key: K; value: V }> = [];
    for (let i = 0; i < this.capacity; i++) {
      let curr = this.buckets[i];
      while (curr) {
        list.push({ key: curr.key, value: curr.value });
        curr = curr.next;
      }
    }
    return list;
  }

  /**
   * Provides detailed diagnostics of all buckets for the DSA Lab Visualizer
   */
  public getDiagnostics() {
    let totalCollisions = 0;
    let populatedBuckets = 0;

    const bucketsView = this.buckets.map((entry, index) => {
      const chain: Array<{ key: K; value: any }> = [];
      let curr = entry;
      while (curr) {
        chain.push({ key: curr.key, value: curr.value });
        curr = curr.next;
      }

      if (chain.length > 0) populatedBuckets++;
      if (chain.length > 1) totalCollisions += chain.length - 1;

      return {
        bucketIndex: index,
        chainLength: chain.length,
        entries: chain,
      };
    });

    return {
      totalItems: this.count,
      capacity: this.capacity,
      loadFactor: Number((this.count / this.capacity).toFixed(3)),
      populatedBuckets,
      totalCollisions,
      buckets: bucketsView,
    };
  }
}
