import fs from 'fs';
import path from 'path';
import pool from './config/db.js';

async function runMigrations() {
    try {
        console.log("Running migrations...");

        const migrationFile = path.resolve("src/migrations/001_init.sql");
        const sql = fs.readFileSync(migrationFile, "utf8");

        // MySQL không cho phép USE trong query => chia nhỏ từng câu lệnh
        const statements = sql
            .split(";")
            .map(s => s.trim())
            .filter(s => s.length);

        for (const statement of statements) {
            await pool.query(statement);
        }

        console.log("Migration completed!");
        process.exit(0);
    } catch (err) {
        console.error("Migration error:", err);
        process.exit(1);
    }
}

runMigrations();