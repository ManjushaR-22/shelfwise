# 📚 ShelfWise – Smart Library Management System (DSA Edition)

> An academic, full-stack, enterprise-grade Library Management System designed to demonstrate the practical application of 12 foundational **Data Structures and Algorithms (DSA)** in a real-world library environment.

---

## 🌟 Overview & Key Highlights

ShelfWise is not just a standard CRUD web application. Every key library workflow is backed by custom-implemented TypeScript data structures and algorithms, persisted to a real **SQLite** database using Node v24's native `DatabaseSync` engine:

- **Frontend**: React 18 with TypeScript, Tailwind CSS, Lucide React icons, and Recharts analytics.
- **Backend**: Node.js v24, Express.js with TypeScript (`tsx`), REST API, CORS.
- **Database**: SQLite with persistent disk storage (`data/shelfwise.sqlite`) and ACID transactions.
- **DSA Lab**: Dedicated interactive demonstration suite in the admin console providing real-time visual inspection and benchmarking of all 12 data structures.
- **Role-Based Authentication**: Seamless 1-click switching between Librarian (Admin) and Student accounts.

---

## 🏗️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React.js 18 + TypeScript | Component-driven UI architecture |
| **Bundler** | Vite 6 | Sub-second HMR and optimized production bundles |
| **Styling** | Tailwind CSS | Modern Navy Blue & Light Blue SaaS aesthetic |
| **Icons** | Lucide React | High-contrast vector iconography |
| **Charts** | Recharts | Interactive circulation & borrow trend visualizations |
| **Routing** | React Router v6 | Nested layouts, guards, and deep-linking |
| **State Management** | React Context API | `AuthContext` and `ToastContext` with Undo callbacks |
| **Backend Runtime** | Node.js v24 (LTS) | Fast JavaScript/TypeScript execution |
| **API Server** | Express.js | Structured REST endpoints |
| **Database** | SQLite (`node:sqlite`) | Zero external native compilation dependencies, WAL mode |
| **Testing** | Node Test Runner (`node:test`) | Fast unit & workflow verification |

---

## 🧠 Data Structures & Algorithms Implementation Map

All data structures are implemented from scratch in `backend/src/data-structures/` and `backend/src/algorithms/`:

| # | Data Structure / Algorithm | Practical Library Feature | Implementation Details | Time Complexity |
|---|---|---|---|---|
| **A** | **Dynamic Array** (`DynamicArray.ts`) | Book Inventory Management | Automatically doubles capacity on overflow and shrinks on underflow; provides contiguous memory slot tracking. | Amortized $\mathcal{O}(1)$ append; $\mathcal{O}(n)$ resize |
| **B** | **Singly Linked List** (`SinglyLinkedList.ts`) | Student Borrowing History | Chronological reading timeline where each node connects to the student's next borrow record (`head -> node -> null`). | $\mathcal{O}(1)$ prepend/tail append; $\mathcal{O}(n)$ traversal |
| **C** | **Doubly Linked List** (`DoublyLinkedList.ts`) | Recently Viewed Books | Browser-style bidirectional reading trail with interactive `prev` and `next` pointer navigation. | $\mathcal{O}(1)$ step back/forward |
| **D** | **Stack** (`Stack.ts`) | Administrative Undo System | LIFO stack preserving state changes (book deletes, edits, returns). Admins can pop and rollback actions. | $\mathcal{O}(1)$ push, pop, peek |
| **E** | **FIFO Queue** (`Queue.ts`) | Reservation Waiting List | Book-specific waiting queue. When an unavailable copy is returned, the student at the front is automatically allocated the book. | $\mathcal{O}(1)$ enqueue, dequeue |
| **F** | **Circular Queue** (`CircularQueue.ts`) | Notification Ring Buffer | Fixed-capacity ring buffer for overdue alerts and background dispatchers using modular index arithmetic `(rear + 1) % capacity`. | $\mathcal{O}(1)$ strictly constant |
| **G** | **Hash Table** (`HashTable.ts`) | Instant O(1) Lookups | Separate Chaining hash table using polynomial rolling hash `(∑ key[i] * 31^i) % capacity` for ISBN $\to$ Book and MemberID $\to$ Student. | $\mathcal{O}(1)$ average lookup |
| **H** | **AVL Tree** (`AVLTree.ts`) | Balanced Catalog Index | Self-balancing binary search tree indexed by title with automatic Left/Right rotations to maintain height balance ($|h_L - h_R| \le 1$). | $\mathcal{O}(\log n)$ guaranteed |
| **I** | **Priority Queue / Max-Heap** (`PriorityQueue.ts`) | Overdue Loans Priority | Binary Max-Heap prioritizing overdue loans by urgency score ($days \times 10 + fine$). | $\mathcal{O}(\log n)$ insert / extract max |
| **J** | **Trie (Prefix Tree)** (`Trie.ts`) | Search Autocomplete | Prefix tree indexing book titles and authors, yielding sub-millisecond suggestions as the user types. | $\mathcal{O}(m)$ prefix length |
| **K** | **Weighted Graph** (`Graph.ts`) | Recommendation Engine | Books are vertices; weighted edges connect titles based on shared categories, authors, and co-borrowing clusters. Traversed with BFS. | $\mathcal{O}(V + E)$ BFS traversal |
| **L** | **Sorting Algorithms** (`sorting.ts`, `searching.ts`) | Multi-Attribute Catalog Sorting | Bubble Sort, Insertion Sort, Merge Sort, and Quick Sort with comparative benchmarking arena (comparisons, swaps, runtime in ms). | $\mathcal{O}(n \log n)$ Quick/Merge; $\mathcal{O}(n^2)$ Bubble/Insertion |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js v20+ or v24+
- npm v10+

### Installation & Execution

1. **Clone or enter the directory:**
   ```bash
   cd c:/Users/incha/OneDrive/Desktop/ds
   ```

2. **Install all dependencies:**
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```

3. **Start the Backend Server (Port 5000):**
   ```bash
   cd backend
   npm run dev
   ```

4. **Start the Frontend Application (Port 5173):**
   *(In a second terminal)*
   ```bash
   cd frontend
   npm run dev
   ```

5. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## 🔑 Demo User Accounts (1-Click Switcher Available in Navbar)

| Role | Name | Email | Password | Member ID | Notes |
| **Librarian (Admin)** | Library Administrator | `admin@shelfwise.edu` | `admin123` | `ADM-2026-001` | Full administrative access, Undo Stack, and DSA Lab |
| **Student** | Alex Chen | `student@shelfwise.edu` | `student123` | `STU-2026-042` | Active loans, overdue fines, and reservations |
| **Student** | Sarah Jenkins | `sarah.j@shelfwise.edu` | `student123` | `STU-2026-088` | Active borrow loans |
| **Student** | Priya Patel | `priya.p@shelfwise.edu` | `student123` | `STU-2026-104` | Active research student |

---

## 🧪 Automated Testing

ShelfWise comes with test suites verifying all 12 data structures and real library workflows:

```bash
cd backend
npm run test:ts
```

### Verified Test Cases:
1. `DynamicArray`: Resizing, doubling on overflow, shrink on underflow, index shifts.
2. `SinglyLinkedList`: Chronological append, prepend, traversal, deletion.
3. `DoublyLinkedList`: Bidirectional visit, forward/backward navigation.
4. `Stack`: LIFO ordering, push, pop, peek, capacity limits.
5. `Queue`: FIFO ordering, enqueue, dequeue, front pointer.
6. `CircularQueue`: Modular slot arithmetic `(rear + 1) % capacity`, ring wrapping.
7. `HashTable`: Polynomial rolling hash, separate chaining collision handling.
8. `AVLTree`: Self-balancing rotations, height balance preservation, in-order traversal.
9. `PriorityQueue`: Max-heap property preservation on extraction.
10. `Trie`: Sub-millisecond prefix matching and suggestion collection.
11. `Graph`: BFS recommendation ranking with distance attenuation.
12. `Sorting & Searching`: Bubble, Insertion, Merge, Quick sorts, and Binary search.
13. `Library Workflows`: Book checkout, limit check, return, overdue fine assessment, automatic FIFO waitlist queue fulfillment, and Administrative Undo Stack rollback.

---

## 🔬 DSA Lab Highlights

Access the **DSA Lab** via the Admin Sidebar:
- **Interactive Stack Visualizer**: Push and pop operations linked to actual admin undo actions.
- **FIFO Queue Visualizer**: Real-time line of students waiting for returned copies.
- **Circular Queue Visualizer**: Interactive ring with slot pointers and task dispatch buttons.
- **Hash Table Inspector**: Live bucket array with collision lists and instant ISBN lookup tester.
- **AVL Tree Explorer**: Hierarchical tree layout with height and balance factor tags.
- **Heap Visualizer**: Max-Heap array and tree representation of overdue loan urgency.
- **Trie Explorer**: Hierarchical character branch paths for search queries.
- **Graph Visualizer**: Interactive vertex network with live BFS recommendation runner.
- **Sorting Arena**: Live side-by-side benchmark of Bubble, Insertion, Merge, and Quick Sort on random, reversed, or sorted datasets.

---

## 📂 Project Structure

```
ds/
├── backend/
│   ├── src/
│   │   ├── algorithms/       # Bubble, Insertion, Merge, Quick Sort & Binary Search
│   │   ├── data-structures/  # 11 Custom TypeScript DSA Classes
│   │   ├── db/               # SQLite DatabaseSync, Schema, and Seed script
│   │   ├── routes/           # REST API Route Handlers
│   │   ├── services/         # LibraryEngine central DSA manager
│   │   ├── tests/            # Automated DSA & Workflow test suites
│   │   └── server.ts         # Express server entrypoint
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/       # UI Cards, Modals, Navbar, Sidebar, and 10 DSA Visualizers
│   │   ├── context/          # AuthContext & ToastContext (Undo)
│   │   ├── pages/            # Admin, Student, and Catalog Pages
│   │   ├── services/         # Typed API Client
│   │   ├── types/            # Domain & DSA types
│   │   ├── App.tsx           # Route tree & Layout
│   │   └── main.tsx          # Client entrypoint
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
└── README.md
```
