import request from 'supertest';
import app from '../app.js';
import { pool } from '../config/db.js';

describe('Auth API', () => {
    beforeAll(async () => {
        await pool.query('DELETE FROM users');
    });

    afterAll(async () => {
        await pool.end();
    });

    test('Signup => should create a new user', async () => {
        const res = await request(app)
            .post('/api/auth/signup')
            .send({ username: 'testuser', email: 'test@example.com', password: '12345' });

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty('message');
    });

    test('Login => should return JWT token', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'test@example.com', password: '12345' });

        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('token');
    });
});