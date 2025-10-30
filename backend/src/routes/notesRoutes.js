import express from 'express';
import pool from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';
import { makePublicToken } from '../utils/helpers.js';
import { addNote, filterNote, getAllNotes, getNoteById, myNote, removeNote, updateNote } from '../controller/notesController.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Create note
router.post('/', authMiddleware, upload.single('image'), addNote);

// Update
router.put('/:id', authMiddleware, upload.single('image'), updateNote);

// Delete
router.delete('/:id', authMiddleware, removeNote);


// Read all
router.get('/', getAllNotes);

router.get('/mynotes', authMiddleware, myNote);

// List with search + pagination
// GET /notes? q=keyword & page=1 & limit=10
router.get('/filter', filterNote);

// Read single
router.get('/:id', getNoteById);

// Create / remove public share link
router.post('/:id/share', authMiddleware, async (req, res) => {
    const id = Number(req.params.id);
    try {
        const token = makePublicToken();
        await pool.query('UPDATE notes SET public_token = ? WHERE id = ? AND user_id = ?', [token, id, req.user.id]);
        res.json({ publicUrl: `/public/${token}` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/:id/unshare', authMiddleware, async (req, res) => {
    const id = Number(req.params.id);
    try {
        await pool.query('UPDATE notes SET public_token = NULL WHERE id = ? AND user_id = ?', [id, req.user.id]);
        res.json({ message: 'Unshared' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Public endpoint to read share link (no auth)
router.get('/public/:token', async (req, res) => {
    const token = req.params.token;
    const [rows] = await pool.query('SELECT id, title, content, image_url, created_at, updated_at FROM notes WHERE public_token = ? LIMIT 1', [token]);
    if (!rows[0]) return res.status(404).json({ message: 'Not found' });
    res.json(rows[0]);
});

export default router;