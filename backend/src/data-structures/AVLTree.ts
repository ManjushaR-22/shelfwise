/**
 * AVLTree.ts
 * Custom implementation of a self-balancing AVL Binary Search Tree.
 * 
 * ShelfWise Application:
 * Maintains a sorted, indexed catalog of books (e.g. by Title or ISBN).
 * Guarantees O(log n) worst-case search, insert, and delete through
 * automatic tree rotations.
 */

export class AVLNode<K, V> {
  public key: K;
  public value: V;
  public height: number = 1;
  public left: AVLNode<K, V> | null = null;
  public right: AVLNode<K, V> | null = null;

  constructor(key: K, value: V) {
    this.key = key;
    this.value = value;
  }
}

export class AVLTree<K extends string | number, V> {
  private root: AVLNode<K, V> | null = null;
  private count: number = 0;

  private height(node: AVLNode<K, V> | null): number {
    return node ? node.height : 0;
  }

  private getBalance(node: AVLNode<K, V> | null): number {
    return node ? this.height(node.left) - this.height(node.right) : 0;
  }

  private updateHeight(node: AVLNode<K, V>): void {
    node.height = 1 + Math.max(this.height(node.left), this.height(node.right));
  }

  /**
   * Right Rotation (Clockwise)
   *        y                               x
   *       / \     Right Rotation          /  \
   *      x   T3   -------------->        T1   y
   *     / \                                  / \
   *    T1  T2                               T2  T3
   */
  private rotateRight(y: AVLNode<K, V>): AVLNode<K, V> {
    const x = y.left!;
    const T2 = x.right;

    x.right = y;
    y.left = T2;

    this.updateHeight(y);
    this.updateHeight(x);

    return x;
  }

  /**
   * Left Rotation (Counter-Clockwise)
   *        x                               y
   *       / \     Left Rotation           /  \
   *      T1  y    -------------->        x   T3
   *         / \                         / \
   *        T2  T3                      T1  T2
   */
  private rotateLeft(x: AVLNode<K, V>): AVLNode<K, V> {
    const y = x.right!;
    const T2 = y.left;

    y.left = x;
    x.right = T2;

    this.updateHeight(x);
    this.updateHeight(y);

    return y;
  }

  /**
   * Inserts key-value and rebalances tree.
   * Time Complexity: O(log n)
   */
  public insert(key: K, value: V): void {
    this.root = this.insertNode(this.root, key, value);
  }

  private insertNode(node: AVLNode<K, V> | null, key: K, value: V): AVLNode<K, V> {
    if (!node) {
      this.count++;
      return new AVLNode(key, value);
    }

    if (key < node.key) {
      node.left = this.insertNode(node.left, key, value);
    } else if (key > node.key) {
      node.right = this.insertNode(node.right, key, value);
    } else {
      // Key already exists: update payload
      node.value = value;
      return node;
    }

    this.updateHeight(node);
    const balance = this.getBalance(node);

    // Left-Left case
    if (balance > 1 && key < node.left!.key) {
      return this.rotateRight(node);
    }

    // Right-Right case
    if (balance < -1 && key > node.right!.key) {
      return this.rotateLeft(node);
    }

    // Left-Right case
    if (balance > 1 && key > node.left!.key) {
      node.left = this.rotateLeft(node.left!);
      return this.rotateRight(node);
    }

    // Right-Left case
    if (balance < -1 && key < node.right!.key) {
      node.right = this.rotateRight(node.right!);
      return this.rotateLeft(node);
    }

    return node;
  }

  /**
   * Searches for a node by key.
   * Time Complexity: O(log n)
   */
  public search(key: K): V | null {
    let current = this.root;
    while (current) {
      if (key === current.key) {
        return current.value;
      }
      current = key < current.key ? current.left : current.right;
    }
    return null;
  }

  /**
   * In-Order Traversal (Sorted order)
   * Time Complexity: O(n)
   */
  public inOrderTraversal(): V[] {
    const result: V[] = [];
    const traverse = (node: AVLNode<K, V> | null) => {
      if (!node) return;
      traverse(node.left);
      result.push(node.value);
      traverse(node.right);
    };
    traverse(this.root);
    return result;
  }

  public size(): number {
    return this.count;
  }

  public getTreeHeight(): number {
    return this.height(this.root);
  }

  /**
   * Serializes the tree structure for hierarchical visualization in DSA Lab
   */
  public getVisualizationTree(): any {
    const buildHierarchy = (node: AVLNode<K, V> | null): any => {
      if (!node) return null;
      return {
        key: node.key,
        value: node.value,
        height: node.height,
        balance: this.getBalance(node),
        left: buildHierarchy(node.left),
        right: buildHierarchy(node.right),
      };
    };
    return buildHierarchy(this.root);
  }
}
