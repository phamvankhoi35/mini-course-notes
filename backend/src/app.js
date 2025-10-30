import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env' });

import authRoutes from './routes/authRoutes.js';
import notesRoutes from './routes/notesRoutes.js';
import fileRoutes from './routes/fileRoutes.js';
import pool from './config/db.js';

const app = express();
app.use(cors());
app.use(express.json());

// lấy __dirname khi dùng ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// cho phép truy cập thư mục uploads qua URL /uploads
app.use('/file', express.static(path.join(__dirname, 'uploads')));


// routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
// app.use('/file', express.static('uploads'));

// health
app.get('/api/health', (req, res) => res.json({ ok: true }));

// test DB connection
app.get("/api/db-check", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT NOW() AS time");
        res.json({ connected: true, time: rows[0].time });
    } catch (error) {
        console.error("DB connection error:", error.message);
        res.status(500).json({ connected: false, error: error.message });
    }
});

const PORT = process.env.PORT || 4000;

// try connect db first before start
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));