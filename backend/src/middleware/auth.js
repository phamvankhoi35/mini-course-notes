import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export function authMiddleware(req, res, next) {
    const auth = req.headers.authorization;

    if (!auth || !auth.startsWith("Bearer ")) {
        console.log('Missing or malformed Authorization header:', auth);
        return res.status(401).json({ message: 'Missing Authorization' });
    }

    const token = auth.split(' ')[1];

    if (!token) {
        console.log('No token found');
        return res.status(401).json({ message: 'Invalid token format' });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.user = payload; // { id, username, ... }
        console.log('Authenticated user:', payload);
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}