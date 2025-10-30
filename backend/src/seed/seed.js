import bcrypt from 'bcrypt'
import pool from "../config/db.js";

async function seed() {
    try {
        console.log("Seeding database...");

        const hashed = await bcrypt.hash("12345", 10);

        // Admin mặc định
        await pool.query(`
        INSERT IGNORE INTO users (username, email, password)
        VALUES ('admin', 'admin@gmail.com', ?)
      `, [hashed]);

        // Note mẫu
        await pool.query(`
        INSERT IGNORE INTO notes (user_id, title, content, is_public)
        VALUES
          (1, 'Java Basics', 'OOP, inheritance, polymorphism', TRUE),
          (1, 'Node.js', 'Express + MySQL setup', FALSE)
      `);

        console.log("Seed completed!");
        process.exit(0);
    } catch (error) {
        console.error("Seeding error:", err);
        process.exit(1);
    }
}

seed();