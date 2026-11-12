/**
 * searching.ts
 * Implementations of Binary Search and Linear Search algorithms.
 * 
 * ShelfWise Application:
 * Binary Search provides O(log n) lookups across pre-sorted catalogue arrays.
 */

export interface SearchMetrics {
  foundIndex: number;
  comparisons: number;
  durationMs: number;
  algorithm: string;
}

/**
 * Binary Search: Divides search interval in half each iteration.
 * Requires sorted array.
 * Best: O(1), Average/Worst: O(log n)
 */
export function binarySearch<T>(
  sortedArr: T[],
  target: string | number,
  keyExtractor: (item: T) => string | number
): SearchMetrics {
  const start = performance.now();
  let comparisons = 0;
  let low = 0;
  let high = sortedArr.length - 1;
  let foundIndex = -1;

  while (low <= high) {
    comparisons++;
    const mid = Math.floor((low + high) / 2);
    const midVal = keyExtractor(sortedArr[mid]);

    if (midVal === target) {
      foundIndex = mid;
      break;
    } else if (midVal < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  const durationMs = Number((performance.now() - start).toFixed(3));
  return { foundIndex, comparisons, durationMs, algorithm: 'Binary Search (O(log n))' };
}

/**
 * Linear Search: Inspects each element sequentially.
 * Best: O(1), Average/Worst: O(n)
 */
export function linearSearch<T>(
  arr: T[],
  predicate: (item: T) => boolean
): SearchMetrics {
  const start = performance.now();
  let comparisons = 0;
  let foundIndex = -1;

  for (let i = 0; i < arr.length; i++) {
    comparisons++;
    if (predicate(arr[i])) {
      foundIndex = i;
      break;
    }
  }

  const durationMs = Number((performance.now() - start).toFixed(3));
  return { foundIndex, comparisons, durationMs, algorithm: 'Linear Search (O(n))' };
}
