import * as SQLite from 'expo-sqlite';

const DB_NAME = 'fino.db';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Returns the singleton SQLite database instance with WAL mode and foreign keys enabled.
 */
export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
      return db;
    })();
  }
  return dbPromise;
}
