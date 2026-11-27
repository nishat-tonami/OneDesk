import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const DUMMY_HASH = bcrypt.hashSync('dummy', 10);
const publicUser = (u) => ({
    id: u.id, loginId: u.login_id, name: u.name, role: u.role,
    departmentId: u.department_id, clearanceOffice: u.clearance_office,
});

router.post('/login', async (req, res, next) => {
    try {
        const { loginId, password } = req.body;
        if (!loginId || !password) return res.status(400).json({ message: 'Missing fields' });
        const [rows] = await pool.query('SELECT * FROM users WHERE login_id = ?', [loginId]);
        const user = rows[0];
        const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
        if (!user || !user.is_active || !ok)
            return res.status(401).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
        res.cookie('token', token, {
            httpOnly: true, sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production', maxAge: 8 * 60 * 60 * 1000,
        });
        res.json(publicUser(user));
    } catch (e) { next(e); }
});

router.post('/logout', (_req, res) => { res.clearCookie('token'); res.json({ ok: true }); });
router.get('/me', requireAuth, (req, res) => res.json(publicUser(req.user)));

export default router;