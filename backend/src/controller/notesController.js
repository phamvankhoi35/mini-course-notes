import pool from '../config/db.js'


export const addNote = async (req, res) => {
    try {
        const { title, content, is_public } = req.body;
        const userId = req.user.id;

        if (!title || title.trim() === '') return res.status(400).json({ message: 'title required' });

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        let imageUrl = null;
        if (req.file) {
            if (!req.file.filename) {
                return res.status(400).json({ message: 'Invalid image upload' });
            }
            imageUrl = `/file/${req.file.filename}`;
        }
        const [result] = await pool.query(
            `
                INSERT INTO notes (user_id, title, content, image_url, is_public) 
                VALUES (?, ?, ?, ?, ?)
            `,
            [userId, title, content || null, imageUrl || null, is_public === '1']
        );

        const id = result.insertId;

        res.status(201).json({
            id,
            user_id: userId,
            title,
            content,
            is_public: is_public === '1',
            image_url: imageUrl,
        });

        // const [rows] = await pool.query('SELECT * FROM notes WHERE id = ?', [id]);
        // res.status(201).json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
}

export const getNoteById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!req.params.id || isNaN(id)) {
            return res.status(400).json({ message: 'Invalid note id' });
        }
        const [rows] = await pool.query(
            'SELECT * FROM notes WHERE id = ?',
            [id]
        );
        if (rows.length === 0)
            return res.status(404).json({ message: 'Note not found' });
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
}

export const myNote = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(400).json({ message: 'User ID missing in token' });
        }

        // Lấy query params
        const search = req.query.search ? `%${req.query.search}%` : '%%';
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        // Đếm tổng số record (để tính total pages)
        const [countRows] = await pool.query(
            `SELECT COUNT(*) AS total 
             FROM notes 
             WHERE user_id = ? AND title LIKE ?`,
            [userId, search]
        );
        const total = countRows[0]?.total || 0;

        // Lấy danh sách note có phân trang
        const [rows] = await pool.query(
            `SELECT * FROM notes 
             WHERE user_id = ? AND title LIKE ? 
             ORDER BY created_at DESC 
             LIMIT ? OFFSET ?`,
            [userId, search, limit, offset]
        );

        res.json({
            data: rows,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error getting user notes' });
    }
}

export const getAllNotes = async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM notes WHERE is_public = TRUE ORDER BY updated_at DESC'
        );

        if (rows.length === 0)
            return res.status(404).json({ message: 'No public notes found' });

        res.json(rows); // trả về toàn bộ danh sách
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
}

export const updateNote = async (req, res) => {
    try {
        const { title, content, is_public } = req.body;
        const userId = req.user.id;
        const id = Number(req.params.id);

        if (!id) return res.status(400).json({ message: 'Invalid note ID' });

        const [rows] = await pool.query(
            'SELECT * FROM notes WHERE id = ? AND user_id = ?',
            [id, userId]
        );

        if (!rows.length)
            return res.status(404).json({ message: 'Note not found or no permission' });

        const oldNote = rows[0];

        const newTitle = title !== undefined && title.trim() !== '' ? title : oldNote.title;
        const newContent = content !== undefined ? content : oldNote.content;
        const newIsPublic = is_public !== undefined ? is_public === '1' || is_public === true : oldNote.is_public;
        const newImageUrl = req.file ? `/file/${req.file.filename}` : oldNote.image_url;

        // Thực hiện UPDATE
        await pool.query(
            `
            UPDATE notes 
            SET title = ?, content = ?, image_url = ?, is_public = ? 
            WHERE id = ? AND user_id = ?
            `,
            [newTitle, newContent, newImageUrl, newIsPublic, id, userId]
        );

        // Trả về bản ghi đã cập nhật
        const [updatedRows] = await pool.query(
            'SELECT * FROM notes WHERE id = ? AND user_id = ?',
            [id, userId]
        );

        res.json(updatedRows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
}

export const removeNote = async (req, res) => {
    const id = Number(req.params.id);
    try {
        const [result] = await pool.query('DELETE FROM notes WHERE id = ? AND user_id = ?', [id, req.user.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Not found or no permission' });
        res.json({ message: 'Deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
}

export const filterNote = async (req, res) => {
    const q = req.query.q ? `%${req.query.q}%` : '%';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    try {
        let totalQuery = '';
        let dataQuery = '';
        let params = [];

        // Nếu có user (đã đăng nhập)
        if (req.user && req.user.id) {
            totalQuery = `
        SELECT COUNT(*) AS total
        FROM notes
        WHERE user_id = ? AND title LIKE ?
      `;
            dataQuery = `
        SELECT *
        FROM notes
        WHERE user_id = ? AND title LIKE ?
        ORDER BY updated_at DESC
        LIMIT ? OFFSET ?
      `;
            params = [req.user.id, q, limit, offset];
        } else {
            // Nếu chưa login, chỉ cho phép xem note công khai
            totalQuery = `
        SELECT COUNT(*) AS total
        FROM notes
        WHERE is_public = TRUE AND title LIKE ?
      `;
            dataQuery = `
        SELECT *
        FROM notes
        WHERE is_public = TRUE AND title LIKE ?
        ORDER BY updated_at DESC
        LIMIT ? OFFSET ?
      `;
            params = [q, limit, offset];
        }

        const [[{ total }]] = await pool.query(totalQuery, params.slice(0, -2));
        const [rows] = await pool.query(dataQuery, params);

        res.json({
            data: rows,
            meta: { total: Number(total), page, limit, pages: Math.ceil(total / limit) },
        });
    } catch (err) {
        console.error('Filter note error:', err);
        res.status(500).json({ message: 'Server error' });
    }
};