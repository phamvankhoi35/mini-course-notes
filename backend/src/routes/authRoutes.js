import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import dotenv from 'dotenv';
import { login, logout, profile, signup } from '../controller/authController.js';
import { authMiddleware } from '../middleware/auth.js';
dotenv.config();

const router = express.Router();

// đăng ký tài khoản
router.post('/signup', signup);

// đăng nhập tk
router.post('/login', login);

// đăng xuất
router.post('/logout', authMiddleware, logout);

// profile
router.get('/profile', authMiddleware, profile);

export default router;