/**
 * Trie.ts
 * Custom implementation of a Trie (Prefix Tree) data structure.
 * 
 * ShelfWise Application:
 * Powers instant sub-millisecond search autocomplete for book titles and authors.
 * As the user types into the search box, the Trie traverses down prefix branches
 * and returns top completion suggestions.
 */

export interface TrieSuggestion<T> {
  word: string;
  payload: T;
}

export class TrieNode<T> {
  public children: Map<string, TrieNode<T>> = new Map();
  public isEndOfWord: boolean = false;
  public payloads: T[] = [];
  public fullWord: string = '';
}

export class Trie<T> {
  private root: TrieNode<T> = new TrieNode();
  private totalWords: number = 0;

  /**
   * Normalizes word for consistent prefix matching.
   */
  private clean(str: string): string {
    return str.toLowerCase().trim();
  }

  /**
   * Inserts a word and associated book payload into the Trie.
   * Time Complexity: O(m) where m is length of the word.
   */
  public insert(word: string, payload: T): void {
    const cleaned = this.clean(word);
    if (!cleaned) return;

    let curr = this.root;
    for (const char of cleaned) {
      if (!curr.children.has(char)) {
        curr.children.set(char, new TrieNode<T>());
      }
      curr = curr.children.get(char)!;
    }

    if (!curr.isEndOfWord) {
      curr.isEndOfWord = true;
      this.totalWords++;
    }
    curr.fullWord = word;
    curr.payloads.push(payload);
  }

  /**
   * Finds all suggestions starting with prefix.
   * Time Complexity: O(p + k) where p is prefix length and k is descendants.
   */
  public autocomplete(prefix: string, limit: number = 8): TrieSuggestion<T>[] {
    const cleaned = this.clean(prefix);
    const results: TrieSuggestion<T>[] = [];

    let curr = this.root;
    // 1. Traverse to prefix node
    for (const char of cleaned) {
      if (!curr.children.has(char)) {
        return []; // No matches
      }
      curr = curr.children.get(char)!;
    }

    // 2. DFS to collect all words under this prefix
    const dfs = (node: TrieNode<T>) => {
      if (results.length >= limit) return;

      if (node.isEndOfWord) {
        for (const payload of node.payloads) {
          results.push({
            word: node.fullWord,
            payload,
          });
          if (results.length >= limit) return;
        }
      }

      for (const [, child] of node.children) {
        dfs(child);
      }
    };

    dfs(curr);
    return results;
  }

  public size(): number {
    return this.totalWords;
  }

  /**
   * Hierarchical representation for DSA Lab Trie visualizer
   */
  public getVisualizationTree(maxDepth: number = 3): any {
    const build = (node: TrieNode<T>, char: string, depth: number): any => {
      if (depth > maxDepth) return null;
      const childrenArr: any[] = [];
      for (const [ch, child] of node.children.entries()) {
        const childVis = build(child, ch, depth + 1);
        if (childVis) childrenArr.push(childVis);
      }
      return {
        char: char || 'ROOT',
        isWord: node.isEndOfWord,
        word: node.fullWord || undefined,
        childrenCount: node.children.size,
        children: childrenArr,
      };
    };

    return build(this.root, '', 0);
  }
}
