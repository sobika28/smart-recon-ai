import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db;

/**
 * Initialize the SQLite database
 */
export async function initDb() {
    const dbPath = path.join(__dirname, '../database.sqlite');

    db = await open({
        filename: dbPath,
        driver: sqlite3.Database
    });

    // Create Tables
    await db.exec(`
        CREATE TABLE IF NOT EXISTS transactions (
            id TEXT PRIMARY KEY,
            date TEXT,
            description TEXT,
            amount REAL,
            type TEXT,
            status TEXT,
            source TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS analysis_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            input_text TEXT,
            analysis_result TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            action TEXT,
            details TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);

    console.log('✅ SQLite Database initialized and tables ready.');
    return db;
}

/**
 * Save a single transaction
 */
export async function saveTransaction(txn) {
    const { id, date, description, amount, type, status, source } = txn;
    return await db.run(
        `INSERT OR REPLACE INTO transactions (id, date, description, amount, type, status, source) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, date, description, amount, type, status, source]
    );
}

/**
 * Get all transactions
 */
export async function getAllTransactions() {
    return await db.all('SELECT * FROM transactions ORDER BY created_at DESC');
}

/**
 * Log an audit action
 */
export async function logAudit(action, details) {
    return await db.run(
        'INSERT INTO audit_logs (action, details) VALUES (?, ?)',
        [action, JSON.stringify(details)]
    );
}
