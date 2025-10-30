import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { pool } from '../config/db.js';

let token;

beforeAll(async () => {
    await pool.query('DELETE FROM users');
    await pool.query('DELETE FROM notes');

    const [result] = await pool.query(`
    INSERT INTO users (username, email, password)
    VALUES ('tester', 'tester@example.com', '$2b$10$F7XyIhJ5npl4k1fLk9cF8uvgbAL0zZq7Dja3cAphB.bXnlEYpDJV6')
  `);

    token = jwt.sign({ id: result.insertId, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '1h' });
});

afterAll(async () => {
    await pool.end();
});

describe('Notes API', () => {
    test('Create note => should succeed', async () => {
        const res = await request(app)
            .post('/api/notes')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'Test Note', content: 'This is a note' });

        expect(res.statusCode).toBe(201);
        expect(res.body.title).toBe('Test Note');
    });

    test('Get all public notes => should return array', async () => {
        const res = await request(app).get('/api/notes/public');
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
});