/**
 * sorting.ts
 * Implementation of classic sorting algorithms with metric instrumentation
 * (comparisons, swaps, execution time).
 * 
 * ShelfWise Application:
 * Used for ordering the book catalogue, inventory reports, and priority queues
 * by Title, Publication Year, Popularity, and Available Copies.
 */

export interface SortMetrics<T> {
  sortedArray: T[];
  comparisons: number;
  swaps: number;
  durationMs: number;
  algorithm: string;
}

export type Comparator<T> = (a: T, b: T) => number;

/**
 * Bubble Sort: Repeatedly steps through the list, compares adjacent elements,
 * and swaps them if in the wrong order. Early termination optimization included.
 * Best: O(n), Average/Worst: O(n²)
 */
export function bubbleSort<T>(items: T[], compare: Comparator<T>): SortMetrics<T> {
  const arr = [...items];
  const start = performance.now();
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      if (compare(arr[j], arr[j + 1]) > 0) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        swaps++;
        swapped = true;
      }
    }
    if (!swapped) break; // Array is sorted
  }

  const durationMs = Number((performance.now() - start).toFixed(3));
  return { sortedArray: arr, comparisons, swaps, durationMs, algorithm: 'Bubble Sort' };
}

/**
 * Insertion Sort: Builds sorted array one item at a time by inserting
 * each element into its proper position.
 * Best: O(n), Average/Worst: O(n²)
 */
export function insertionSort<T>(items: T[], compare: Comparator<T>): SortMetrics<T> {
  const arr = [...items];
  const start = performance.now();
  let comparisons = 0;
  let swaps = 0;

  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;

    while (j >= 0) {
      comparisons++;
      if (compare(arr[j], key) > 0) {
        arr[j + 1] = arr[j];
        swaps++;
        j--;
      } else {
        break;
      }
    }
    arr[j + 1] = key;
  }

  const durationMs = Number((performance.now() - start).toFixed(3));
  return { sortedArray: arr, comparisons, swaps, durationMs, algorithm: 'Insertion Sort' };
}

/**
 * Merge Sort: Divide and Conquer algorithm that divides array into two halves,
 * sorts them recursively, and merges the sorted halves.
 * Best/Average/Worst: O(n log n)
 */
export function mergeSort<T>(items: T[], compare: Comparator<T>): SortMetrics<T> {
  const arr = [...items];
  const start = performance.now();
  let comparisons = 0;
  let swaps = 0;

  function merge(left: T[], right: T[]): T[] {
    const result: T[] = [];
    let i = 0;
    let j = 0;

    while (i < left.length && j < right.length) {
      comparisons++;
      if (compare(left[i], right[j]) <= 0) {
        result.push(left[i++]);
      } else {
        result.push(right[j++]);
        swaps++;
      }
    }

    while (i < left.length) result.push(left[i++]);
    while (j < right.length) result.push(right[j++]);

    return result;
  }

  function sort(subArr: T[]): T[] {
    if (subArr.length <= 1) return subArr;
    const mid = Math.floor(subArr.length / 2);
    const left = sort(subArr.slice(0, mid));
    const right = sort(subArr.slice(mid));
    return merge(left, right);
  }

  const sortedArray = sort(arr);
  const durationMs = Number((performance.now() - start).toFixed(3));
  return { sortedArray, comparisons, swaps, durationMs, algorithm: 'Merge Sort' };
}

/**
 * Quick Sort: Selects a pivot and partitions array around pivot such that
 * smaller items are on left and larger on right.
 * Best/Average: O(n log n), Worst: O(n²)
 */
export function quickSort<T>(items: T[], compare: Comparator<T>): SortMetrics<T> {
  const arr = [...items];
  const start = performance.now();
  let comparisons = 0;
  let swaps = 0;

  function partition(low: number, high: number): number {
    const pivot = arr[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
      comparisons++;
      if (compare(arr[j], pivot) <= 0) {
        i++;
        const temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
        swaps++;
      }
    }

    const temp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = temp;
    swaps++;
    return i + 1;
  }

  function sort(low: number, high: number): void {
    if (low < high) {
      const pi = partition(low, high);
      sort(low, pi - 1);
      sort(pi + 1, high);
    }
  }

  sort(0, arr.length - 1);
  const durationMs = Number((performance.now() - start).toFixed(3));
  return { sortedArray: arr, comparisons, swaps, durationMs, algorithm: 'Quick Sort' };
}
