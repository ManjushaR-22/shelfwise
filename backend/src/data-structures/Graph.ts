/**
 * Graph.ts
 * Custom implementation of a Weighted Graph data structure with BFS Traversal.
 * 
 * ShelfWise Application:
 * Powers the smart Book Recommendation Engine.
 * - Books are represented as vertices.
 * - Relationships (edges) connect books based on shared categories, same authors,
 *   or borrowing patterns ("students who borrowed Book A also borrowed Book B").
 * - Breadth-First Search (BFS) traverses the graph to find high-affinity related books.
 */

export interface GraphEdge {
  target: number;
  weight: number; // Higher weight = stronger correlation
  relationshipType: 'same_category' | 'same_author' | 'co_borrowed';
}

export class BookGraph<T = any> {
  private adjacencyList: Map<number, GraphEdge[]> = new Map();
  private vertices: Map<number, T> = new Map();

  /**
   * Adds a book node/vertex.
   */
  public addVertex(bookId: number, metadata: T): void {
    if (!this.vertices.has(bookId)) {
      this.vertices.set(bookId, metadata);
      this.adjacencyList.set(bookId, []);
    }
  }

  /**
   * Adds an edge between two books.
   */
  public addEdge(
    book1: number,
    book2: number,
    weight: number,
    relationshipType: 'same_category' | 'same_author' | 'co_borrowed'
  ): void {
    if (!this.adjacencyList.has(book1) || !this.adjacencyList.has(book2)) return;

    const list1 = this.adjacencyList.get(book1)!;
    const existing1 = list1.find((e) => e.target === book2);
    if (existing1) {
      existing1.weight += weight;
    } else {
      list1.push({ target: book2, weight, relationshipType });
    }

    const list2 = this.adjacencyList.get(book2)!;
    const existing2 = list2.find((e) => e.target === book1);
    if (existing2) {
      existing2.weight += weight;
    } else {
      list2.push({ target: book1, weight, relationshipType });
    }
  }

  /**
   * Recommends books using Breadth-First Search (BFS) starting from bookId.
   * Traverses adjacent and 2nd-degree connected books, ranking by affinity score.
   */
  public recommendBFS(
    startBookId: number,
    limit: number = 6
  ): Array<{ book: T; score: number; reason: string }> {
    if (!this.vertices.has(startBookId)) return [];

    const visited = new Set<number>([startBookId]);
    const queue: Array<{ id: number; depth: number; pathWeight: number; reason: string }> = [];
    const candidates: Map<number, { book: T; score: number; reason: string }> = new Map();

    // Enqueue initial neighbors
    const initialEdges = this.adjacencyList.get(startBookId) || [];
    for (const edge of initialEdges) {
      queue.push({
        id: edge.target,
        depth: 1,
        pathWeight: edge.weight,
        reason: edge.relationshipType === 'co_borrowed' 
          ? 'Frequently borrowed together' 
          : edge.relationshipType === 'same_category' 
          ? 'Related topic & genre' 
          : 'Same author',
      });
      visited.add(edge.target);
    }

    while (queue.length > 0) {
      const { id, depth, pathWeight, reason } = queue.shift()!;
      const bookData = this.vertices.get(id);

      if (bookData) {
        // Distance discount factor (closer = higher)
        const depthPenalty = depth === 1 ? 1.0 : 0.5;
        const score = pathWeight * depthPenalty;

        candidates.set(id, {
          book: bookData,
          score,
          reason,
        });
      }

      // If depth < 2, explore 2nd degree connections
      if (depth < 2) {
        const nextEdges = this.adjacencyList.get(id) || [];
        for (const edge of nextEdges) {
          if (!visited.has(edge.target)) {
            visited.add(edge.target);
            queue.push({
              id: edge.target,
              depth: depth + 1,
              pathWeight: edge.weight,
              reason: 'Recommended through related reading circles',
            });
          }
        }
      }
    }

    // Rank candidates by descending score
    const results = Array.from(candidates.values()).sort((a, b) => b.score - a.score);
    return results.slice(0, limit);
  }

  public getVertexCount(): number {
    return this.vertices.size;
  }

  public getEdgeCount(): number {
    let count = 0;
    for (const [, edges] of this.adjacencyList) {
      count += edges.length;
    }
    return count / 2; // undirected
  }

  /**
   * Serialization for DSA Lab Graph visualizer
   */
  public getGraphVisualization(): {
    nodes: Array<{ id: number; label: string; data: T }>;
    links: Array<{ source: number; target: number; weight: number; type: string }>;
  } {
    const nodes: Array<{ id: number; label: string; data: T }> = [];
    for (const [id, data] of this.vertices.entries()) {
      nodes.push({
        id,
        label: (data as any)?.title || `Book #${id}`,
        data,
      });
    }

    const links: Array<{ source: number; target: number; weight: number; type: string }> = [];
    const seenEdges = new Set<string>();

    for (const [sourceId, edges] of this.adjacencyList.entries()) {
      for (const edge of edges) {
        const edgeKey = [Math.min(sourceId, edge.target), Math.max(sourceId, edge.target)].join('-');
        if (!seenEdges.has(edgeKey)) {
          seenEdges.add(edgeKey);
          links.push({
            source: sourceId,
            target: edge.target,
            weight: edge.weight,
            type: edge.relationshipType,
          });
        }
      }
    }

    return { nodes, links };
  }
}
