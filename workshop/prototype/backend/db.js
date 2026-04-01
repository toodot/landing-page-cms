/**
 * Database Connection Module
 * Supports SQLite (development) and PostgreSQL (production)
 * 
 * Usage:
 *   const db = require('./db');
 *   await db.connect();
 *   const rows = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
 *   await db.close();
 */

const sqlite3 = require('sqlite3').verbose();
const { Client } = require('pg');

class Database {
    constructor() {
        this.db = null;
        this.config = null;
        this.type = null;
    }

    /**
     * Initialize database connection based on environment
     * @param {string} [env=process.env.NODE_ENV] - Environment (dev or prod)
     * @returns {Promise<void>}
     */
    async connect(env = process.env.NODE_ENV || 'dev') {
        if (env === 'prod') {
            await this.connectPostgres();
        } else {
            await this.connectSqlite();
        }
    }

    /**
     * Connect to SQLite database
     * @returns {Promise<void>}
     */
    async connectSqlite() {
        this.type = 'sqlite';
        this.config = {
            dbPath: process.env.DB_PATH || './backend.db'
        };

        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(
                this.config.dbPath,
                (err) => {
                    if (err) {
                        reject(err);
                        return;
                    }
                    
                    // Enable foreign keys in SQLite
                    this.run('PRAGMA foreign_keys = ON');
                    
                    console.log(`✅ Connected to SQLite database: ${this.config.dbPath}`);
                    resolve();
                }
            );
        });
    }

    /**
     * Connect to PostgreSQL database
     * @returns {Promise<void>}
     */
    async connectPostgres() {
        this.type = 'postgresql';
        this.config = {
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT) || 5432,
            database: process.env.DB_NAME || 'facebook_automation',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || ''
        };

        this.db = new Client(this.config);
        
        try {
            await this.db.connect();
            console.log(`✅ Connected to PostgreSQL database: ${this.config.database} @ ${this.config.host}:${this.config.port}`);
        } catch (err) {
            reject(err);
        }
    }

    /**
     * Execute a query with parameters
     * @param {string} sql - SQL query
     * @param {Array} [params=[]] - Query parameters
     * @returns {Promise<Array>} - Query results
     */
    async query(sql, params = []) {
        if (!this.db) {
            throw new Error('Database not connected. Call connect() first.');
        }

        return new Promise((resolve, reject) => {
            this.execute(sql, params, (err, results) => {
                if (err) reject(err);
                else resolve(results);
            });
        });
    }

    /**
     * Execute a non-query SQL statement (INSERT, UPDATE, DELETE)
     * @param {string} sql - SQL statement
     * @param {Array} [params=[]] - Statement parameters
     * @returns {Promise<{ lastID: number, changes: number }>} - Last insert ID and affected rows
     */
    async run(sql, params = []) {
        if (!this.db) {
            throw new Error('Database not connected. Call connect() first.');
        }

        return new Promise((resolve, reject) => {
            this.execute(sql, params, (err, results) => {
                if (err) reject(err);
                else {
                    const result = {
                        lastID: results.lastID || results.insertId || 0,
                        changes: results.changes || results.rowCount || 0
                    };
                    resolve(result);
                }
            });
        });
    }

    /**
     * Execute a transaction
     * @param {Array<{sql: string, params?: Array}>} statements - Array of SQL statements to execute
     * @returns {Promise<void>}
     */
    async transaction(statements) {
        if (!this.db) {
            throw new Error('Database not connected. Call connect() first.');
        }

        return new Promise((resolve, reject) => {
            if (this.type === 'sqlite') {
                this.db.serialize(() => {
                    this.db.run('BEGIN TRANSACTION', (err) => {
                        if (err) {
                            reject(err);
                            return;
                        }

                        let completed = 0;
                        let failed = false;

                        statements.forEach((stmt, index) => {
                            this.db.run(stmt.sql, stmt.params || [], (err) => {
                                if (err) {
                                    failed = true;
                                    this.db.run('ROLLBACK', () => reject(err));
                                    return;
                                }

                                completed++;
                                if (completed === statements.length && !failed) {
                                    this.db.run('COMMIT', (err) => {
                                        if (err) reject(err);
                                        else resolve();
                                    });
                                }
                            });
                        });
                    });
                });
            } else {
                // PostgreSQL transaction
                (async () => {
                    try {
                        await this.db.query('BEGIN');
                        for (const stmt of statements) {
                            await this.db.query(stmt.sql, stmt.params || []);
                        }
                        await this.db.query('COMMIT');
                        resolve();
                    } catch (err) {
                        await this.db.query('ROLLBACK');
                        reject(err);
                    }
                })();
            }
        });
    }

    /**
     * Internal execute method for SQLite/PostgreSQL abstraction
     * @private
     */
    execute(sql, params, callback) {
        if (this.type === 'sqlite') {
            if (params.length > 0) {
                this.db.all(sql, params, callback);
            } else {
                this.db.all(sql, callback);
            }
        } else {
            this.db.query(sql, params, (err, res) => {
                if (err) {
                    callback(err, null);
                } else {
                    callback(null, res.rows);
                }
            });
        }
    }

    /**
     * Close database connection
     * @returns {Promise<void>}
     */
    async close() {
        if (!this.db) return;

        return new Promise((resolve, reject) => {
            if (this.type === 'postgresql') {
                this.db.end((err) => {
                    if (err) reject(err);
                    else {
                        console.log('✅ Disconnected from PostgreSQL');
                        resolve();
                    }
                });
            } else {
                this.db.close((err) => {
                    if (err) reject(err);
                    else {
                        console.log('✅ Disconnected from SQLite');
                        resolve();
                    }
                });
            }
            this.db = null;
        });
    }

    /**
     * Get database type
     * @returns {string} - 'sqlite' or 'postgresql'
     */
    getType() {
        return this.type;
    }

    /**
     * Get connection info
     * @returns {Object} - Connection configuration
     */
    getConfig() {
        return this.config;
    }
}

// Singleton instance
const database = new Database();

module.exports = database;
