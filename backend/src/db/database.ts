/**
 * database.ts
 * SQLite Database Connection & Query Interface using Node.js native node:sqlite DatabaseSync.
 * Zero external native compilation dependencies, full ACID transaction support.
 */

import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const DB_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const DB_FILE = path.join(DB_DIR, 'shelfwise.sqlite');

export class Database {
  private static instance: DatabaseSync | null = null;

  public static getInstance(): DatabaseSync {
    if (!Database.instance) {
      Database.instance = new DatabaseSync(DB_FILE);
      // Enable WAL mode for high concurrency & performance
      Database.instance.exec('PRAGMA journal_mode = WAL;');
      Database.instance.exec('PRAGMA foreign_keys = ON;');
    }
    return Database.instance;
  }

  public static queryAll<T = any>(sql: string, params: any[] = []): T[] {
    const db = Database.getInstance();
    const stmt = db.prepare(sql);
    return stmt.all(...params) as T[];
  }

  public static queryOne<T = any>(sql: string, params: any[] = []): T | undefined {
    const db = Database.getInstance();
    const stmt = db.prepare(sql);
    return stmt.get(...params) as T | undefined;
  }

  public static execute(sql: string, params: any[] = []): { changes: number; lastInsertRowid: number | bigint } {
    const db = Database.getInstance();
    const stmt = db.prepare(sql);
    const result = stmt.run(...params);
    return {
      changes: Number(result.changes),
      lastInsertRowid: result.lastInsertRowid,
    };
  }

  public static execScript(sql: string): void {
    const db = Database.getInstance();
    db.exec(sql);
  }

  public static transaction<T>(callback: () => T): T {
    const db = Database.getInstance();
    db.exec('BEGIN TRANSACTION;');
    try {
      const result = callback();
      db.exec('COMMIT;');
      return result;
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }
}
