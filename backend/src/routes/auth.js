import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const DUMMY_HASH = bcrypt.hashSync('dummy', 10);

async function getProfile(userId) {
    const [rows] = await pool.query(
        `SELECT u.id, u.login_id, u.name, u.email, u.role, u.designation,
            u.department_id, u.clearance_office,
            d.code AS department_code, d.name AS department_name,
            s.session_year, s.current_semester, s.phone
     FROM users u
     LEFT JOIN departments d ON d.id = u.department_id
     LEFT JOIN students s ON s.user_id = u.id
     WHERE u.id = ?`, [userId]);
    const r = rows[0];
    return {
        id: r.id, loginId: r.login_id, name: r.name, email: r.email, role: r.role,
        designation: r.designation, departmentId: r.department_id,
        departmentCode: r.department_code, departmentName: r.department_name,
        clearanceOffice: r.clearance_office,
        session: r.session_year, semester: r.current_semester, phone: r.phone,
    };
}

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
        res.json(await getProfile(user.id));
    } catch (e) { next(e); }
});

router.post('/logout', (_req, res) => { res.clearCookie('token'); res.json({ ok: true }); });

router.get('/me', requireAuth, async (req, res, next) => {
    try { res.json(await getProfile(req.user.id)); } catch (e) { next(e); }
});

export default router;