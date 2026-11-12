/**
 * seed.ts
 * Populates ShelfWise SQLite database with rich, realistic sample academic library data.
 */

import { Database } from './database.js';
import { initDatabase } from './schema.js';

export function seedDatabase(force = false): void {
  initDatabase();

  const userCount = Database.queryOne<{ count: number }>('SELECT COUNT(*) as count FROM users');
  if (!force && userCount && userCount.count > 0) {
    console.log('Database already contains records. Skipping seed.');
    return;
  }

  if (force) {
    Database.execute('PRAGMA foreign_keys = OFF');
    Database.execute('DELETE FROM activity_logs');
    Database.execute('DELETE FROM notifications');
    Database.execute('DELETE FROM reservations');
    Database.execute('DELETE FROM borrow_records');
    Database.execute('DELETE FROM books');
    Database.execute('DELETE FROM categories');
    Database.execute('DELETE FROM users');
    try {
      Database.execute("DELETE FROM sqlite_sequence WHERE name IN ('activity_logs', 'notifications', 'reservations', 'borrow_records', 'books', 'categories', 'users')");
    } catch {
      // sqlite_sequence may not exist
    }
    Database.execute('PRAGMA foreign_keys = ON');
  }

  console.log('Seeding initial library data...');

  Database.transaction(() => {
    // 1. Users
    const insertUser = `
      INSERT INTO users (name, email, password, role, member_id, borrow_limit)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    Database.execute(insertUser, ['Library Administrator', 'admin@shelfwise.edu', 'admin123', 'admin', 'ADM-2026-001', 10]);
    Database.execute(insertUser, ['Alex Chen', 'student@shelfwise.edu', 'student123', 'student', 'STU-2026-042', 4]);
    Database.execute(insertUser, ['Sarah Jenkins', 'sarah.j@shelfwise.edu', 'student123', 'student', 'STU-2026-088', 3]);
    Database.execute(insertUser, ['Priya Patel', 'priya.p@shelfwise.edu', 'student123', 'student', 'STU-2026-104', 3]);
    Database.execute(insertUser, ['Marcus Miller', 'marcus.m@shelfwise.edu', 'student123', 'student', 'STU-2026-215', 3]);

    // 2. Categories
    const categories = [
      ['Data Structures & Algorithms', 'Foundational and advanced computer science algorithms, complexity, and structures', 'Binary'],
      ['Artificial Intelligence & ML', 'Machine learning, neural networks, deep learning, and probabilistic reasoning', 'Cpu'],
      ['Software Engineering & Systems', 'Architecture, design patterns, operating systems, and distributed systems', 'Code'],
      ['Database Systems', 'Relational design, query optimization, ACID transactions, and NoSQL', 'Database'],
      ['Mathematics & Theoretical CS', 'Discrete math, graph theory, automata, and numerical analysis', 'Sigma'],
      ['Science & Quantum Computing', 'Physics, information theory, quantum algorithms, and computational science', 'Atom'],
    ];

    const insertCat = 'INSERT INTO categories (name, description, icon) VALUES (?, ?, ?)';
    for (const [name, desc, icon] of categories) {
      Database.execute(insertCat, [name, desc, icon]);
    }

    // 3. Books (26 academic books)
    const books = [
      // DSA
      ['Introduction to Algorithms (CLRS)', 'Thomas H. Cormen, Charles E. Leiserson', '978-0262033848', 1, 2022, 5, 2, 'Floor 2 - Shelf A1', 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?w=400&q=80', 'The bible of algorithmic analysis covering dynamic programming, graphs, trees, and complexity.', 95],
      ['Algorithms, 4th Edition', 'Robert Sedgewick, Kevin Wayne', '978-0321573513', 1, 2011, 4, 3, 'Floor 2 - Shelf A2', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80', 'Extensive survey of essential algorithms and data structures implemented in Java.', 88],
      ['The Algorithm Design Manual', 'Steven S. Skiena', '978-3030542559', 1, 2020, 3, 1, 'Floor 2 - Shelf A3', 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&q=80', 'Practical guide to algorithm design with catalog of algorithmic problems and solutions.', 82],
      ['Grokking Algorithms', 'Aditya Bhargava', '978-1617292231', 1, 2016, 6, 4, 'Floor 2 - Shelf A4', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80', 'Friendly illustrated guide teaching core computer science algorithms visually.', 91],
      ['Advanced Data Structures', 'Peter Brass', '978-0521880374', 1, 2008, 2, 0, 'Floor 2 - Shelf A5', 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&q=80', 'Comprehensive reference on interval trees, range search trees, suffix trees, and tries.', 70],

      // AI & ML
      ['Artificial Intelligence: A Modern Approach', 'Stuart Russell, Peter Norvig', '978-0134610993', 2, 2020, 5, 3, 'Floor 3 - Shelf B1', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80', 'The authoritative reference on modern AI agents, search algorithms, logic, and neural nets.', 97],
      ['Deep Learning', 'Ian Goodfellow, Yoshua Bengio, Aaron Courville', '978-0262035613', 2, 2016, 4, 1, 'Floor 3 - Shelf B2', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&q=80', 'Mathematical foundations of deep feedforward networks, convolution, and recurrent models.', 90],
      ['Pattern Recognition and Machine Learning', 'Christopher M. Bishop', '978-0387310732', 2, 2006, 3, 0, 'Floor 3 - Shelf B3', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&q=80', 'Bayesian perspective on machine learning, probabilistic models, and kernel methods.', 76],
      ['Hands-On Machine Learning with Scikit-Learn', 'Aurélien Géron', '978-1098125974', 2, 2022, 5, 2, 'Floor 3 - Shelf B4', 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&q=80', 'Practical end-to-end guide to training neural networks and production ML pipelines.', 89],

      // Software Engineering & Systems
      ['Designing Data-Intensive Applications', 'Martin Kleppmann', '978-1449373320', 3, 2017, 6, 2, 'Floor 2 - Shelf C1', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&q=80', 'The definitive architecture book on reliability, scalability, storage engines, and consensus.', 99],
      ['Clean Code: A Handbook of Agile Software Craftsmanship', 'Robert C. Martin', '978-0132350884', 3, 2008, 5, 3, 'Floor 2 - Shelf C2', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&q=80', 'Principles and best practices for writing readable, maintainable, and testable code.', 94],
      ['Design Patterns: Elements of Reusable Object-Oriented Software', 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides', '978-0201633610', 3, 1994, 4, 1, 'Floor 2 - Shelf C3', 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&q=80', 'The seminal Gang of Four catalog of 23 classic software architectural patterns.', 86],
      ['Operating Systems: Three Easy Pieces', 'Remzi H. Arpaci-Dusseau, Andrea C. Arpaci-Dusseau', '978-1985086593', 3, 2018, 4, 3, 'Floor 2 - Shelf C4', 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&q=80', 'Foundations of virtualization, concurrency, lock mechanisms, and file systems.', 84],
      ['Computer Systems: A Programmer’s Perspective', 'Randal E. Bryant, David R. O’Hallaron', '978-0134092669', 3, 2015, 3, 2, 'Floor 2 - Shelf C5', 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=400&q=80', 'Hardware-software interface, memory hierarchies, processor architecture, and linking.', 81],

      // Database Systems
      ['Database System Concepts, 7th Edition', 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan', '978-0078022159', 4, 2019, 4, 2, 'Floor 3 - Shelf D1', 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=400&q=80', 'Comprehensive treatment of relational models, B-trees, indexing, and transaction recovery.', 87],
      ['High Performance MySQL', 'Silvia Botros, Jeremy Tinley', '978-1492080510', 4, 2021, 3, 2, 'Floor 3 - Shelf D2', 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&q=80', 'Optimization techniques for indexing, replication, clustering, and storage engines.', 73],
      ['NoSQL Distilled', 'Pramod J. Sadalage, Martin Fowler', '978-0321826626', 4, 2012, 3, 3, 'Floor 3 - Shelf D3', 'https://images.unsplash.com/photo-1507842229451-9f7a77d13eb8?w=400&q=80', 'A brief guide to the emerging world of polyglot persistence and key-value/graph stores.', 68],

      // Mathematics & Theoretical CS
      ['Concrete Mathematics: A Foundation for Computer Science', 'Ronald L. Graham, Donald E. Knuth, Oren Patashnik', '978-0201558029', 5, 1994, 3, 1, 'Floor 4 - Shelf E1', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&q=80', 'Recurrence relations, generating functions, discrete probability, and asymptotic analysis.', 78],
      ['Introduction to the Theory of Computation', 'Michael Sipser', '978-1133187790', 5, 2012, 4, 3, 'Floor 4 - Shelf E2', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&q=80', 'Automata, formal languages, Turing machines, decidability, and NP-completeness.', 85],
      ['Graph Theory and Its Applications', 'Jonathan L. Gross, Jay Yellen, Mark Anderson', '978-1482249484', 5, 2018, 3, 2, 'Floor 4 - Shelf E3', 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80', 'Structural graph theory, tree decompositions, planar graphs, and network flow algorithms.', 75],
      ['Discrete Mathematics and Its Applications', 'Kenneth H. Rosen', '978-1259676512', 5, 2018, 5, 4, 'Floor 4 - Shelf E4', 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?w=400&q=80', 'Essential mathematical structures including logic, sets, relations, and combinatorics.', 83],

      // Science & Quantum Computing
      ['Quantum Computation and Quantum Information', 'Michael A. Nielsen, Isaac L. Chuang', '978-1107002173', 6, 2010, 3, 1, 'Floor 4 - Shelf F1', 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&q=80', 'The foundational "Mike & Ike" textbook on qubits, circuits, and quantum algorithms.', 80],
      ['Structure and Interpretation of Computer Programs (SICP)', 'Harold Abelson, Gerald Jay Sussman', '978-0262510875', 3, 1996, 4, 2, 'Floor 2 - Shelf C6', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80', 'Functional programming abstractions, interpreters, and metalinguistic abstraction in Scheme.', 92],
      ['Modern Operating Systems, 4th Edition', 'Andrew S. Tanenbaum, Herbert Bos', '978-0133591620', 3, 2014, 3, 1, 'Floor 2 - Shelf C7', 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&q=80', 'Comprehensive guide to modern OS design, process scheduling, and security.', 79],
      ['Python Machine Learning, 3rd Edition', 'Sebastian Raschka, Vahid Mirjalili', '978-1789955750', 2, 2019, 4, 3, 'Floor 3 - Shelf B5', 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&q=80', 'Applied machine learning and deep learning with Python, scikit-learn, and TensorFlow 2.', 87],
    ];

    const insertBook = `
      INSERT INTO books (title, author, isbn, category_id, publication_year, total_copies, available_copies, shelf_location, cover_url, description, popularity_score)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    for (const b of books) {
      Database.execute(insertBook, b);
    }

    // 4. Borrow Records (including active, returned, and overdue with fines)
    const now = new Date();
    const formatDate = (d: Date) => d.toISOString().split('T')[0];

    const dMinus40 = new Date(now.getTime() - 40 * 86400000);
    const dMinus26 = new Date(now.getTime() - 26 * 86400000); // 12 days overdue!
    const dMinus20 = new Date(now.getTime() - 20 * 86400000);
    const dMinus6 = new Date(now.getTime() - 6 * 86400000);  // returned on time
    const dMinus10 = new Date(now.getTime() - 10 * 86400000);
    const dPlus4 = new Date(now.getTime() + 4 * 86400000);   // due soon
    const dPlus10 = new Date(now.getTime() + 10 * 86400000); // active

    const insertBorrow = `
      INSERT INTO borrow_records (book_id, user_id, issue_date, due_date, return_date, status, fine_amount, fine_paid)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    // Overdue record for Alex Chen (CLRS) - 12 days overdue -> fine = 12 * $0.50 = $6.00
    Database.execute(insertBorrow, [1, 2, formatDate(dMinus40), formatDate(dMinus26), null, 'overdue', 6.00, 0]);

    // Active loan for Alex Chen (Designing Data-Intensive Applications)
    Database.execute(insertBorrow, [10, 2, formatDate(dMinus10), formatDate(dPlus4), null, 'borrowed', 0.00, 0]);

    // Returned record for Alex Chen (Grokking Algorithms)
    Database.execute(insertBorrow, [4, 2, formatDate(dMinus40), formatDate(dMinus26), formatDate(dMinus26), 'returned', 0.00, 0]);

    // Overdue record for Sarah Jenkins (Pattern Recognition - Bishop) - 6 days overdue -> fine = $3.00
    Database.execute(insertBorrow, [8, 3, formatDate(dMinus20), formatDate(dMinus6), null, 'overdue', 3.00, 0]);

    // Active loan for Priya Patel (AI: A Modern Approach)
    Database.execute(insertBorrow, [6, 4, formatDate(dMinus10), formatDate(dPlus10), null, 'borrowed', 0.00, 0]);

    // 5. Reservations (Waiting List for out-of-stock books)
    // Book 5 (Advanced Data Structures - 0 available copies) has 2 students waiting in FIFO order
    const insertRes = `
      INSERT INTO reservations (book_id, user_id, reservation_date, queue_position, status)
      VALUES (?, ?, ?, ?, ?)
    `;
    Database.execute(insertRes, [5, 2, formatDate(dMinus10), 1, 'pending']); // Alex Chen is first
    Database.execute(insertRes, [5, 3, formatDate(dMinus6), 2, 'pending']);  // Sarah Jenkins is second

    // Book 8 (Pattern Recognition - 0 available copies) has 1 reservation
    Database.execute(insertRes, [8, 4, formatDate(dMinus6), 1, 'pending']);  // Priya Patel

    // 6. Notifications for the Circular Queue
    const insertNotif = `
      INSERT INTO notifications (user_id, title, message, type, is_read)
      VALUES (?, ?, ?, ?, ?)
    `;
    Database.execute(insertNotif, [2, 'Overdue Alert', 'Your loan of "Introduction to Algorithms (CLRS)" is overdue by 12 days. Current fine: $6.00', 'overdue', 0]);
    Database.execute(insertNotif, [2, 'Due Date Reminder', '"Designing Data-Intensive Applications" is due in 4 days.', 'due_reminder', 0]);
    Database.execute(insertNotif, [3, 'Overdue Alert', 'Your loan of "Pattern Recognition and Machine Learning" is overdue by 6 days.', 'overdue', 0]);
    Database.execute(insertNotif, [4, 'Reservation Confirmed', 'You are #1 in the waiting list for "Pattern Recognition and Machine Learning".', 'info', 1]);
    Database.execute(insertNotif, [1, 'System Ready', 'ShelfWise database and DSA engines initialized successfully.', 'info', 1]);

    // 7. Initial Admin Activity Logs (for the Undo Stack demonstration)
    const insertLog = `
      INSERT INTO activity_logs (action_type, entity_type, entity_id, previous_state, new_state, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    Database.execute(insertLog, ['INIT_SYSTEM', 'system', 1, null, JSON.stringify({ status: 'ready' }), 1]);
  });

  console.log('Database seeded successfully with 26 books, 5 users, active loans, overdue fines, and reservation queues!');
}

if (process.argv[1] && process.argv[1].endsWith('seed.ts') && !process.argv.includes('--test')) {
  seedDatabase();
}
