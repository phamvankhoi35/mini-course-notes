import bcrypt from 'bcrypt'
import pool from '../config/db.js'
import jwt from 'jsonwebtoken'

export const signup = async (req, res) => {
    const { username, password, email, phone, fullname } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'username & password required' });
    const hashed = await bcrypt.hash(password, 10);
    try {
        const [result] = await pool.query(
            'INSERT INTO users (username, password, email, phone, fullname) VALUES (?, ?, ?, ?, ?)',
            [username, hashed, email || null, phone || null, fullname || null]
        );
        const userId = result.insertId;
        const token = jwt.sign({ id: userId, username }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
        res.json({ fullname, username, token });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Username/email/phone already used' });
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
}

export const login = async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'username & password required' });
    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE username = ? LIMIT 1', [username]);
        const user = rows[0];
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });
        const ok = await bcrypt.compare(password, user.password);
        if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
        const token = jwt.sign(
            { id: user.id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );
        res.json({ username, token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
}

export const logout = async (req, res) => {
    // Với JWT, logout frontend chỉ cần xoá token
    // (hoặc lưu vào blacklist nếu bạn muốn bảo mật cao hơn)
    res.json({ message: 'Logged out successfully' });
}

export const profile = async (req, res) => {
    const [rows] = await pool.query('SELECT id, username FROM users WHERE id = ?', [req.user.id]);
    res.json(rows[0]);
}