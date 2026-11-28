import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { transition, WorkflowError } from '../services/workflow.js';

const router = Router();

router.post('/:id/actions', requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ message: 'Invalid application id' });
    }
    try {
        const result = await transition(id, req.user, req.body ?? {});
        res.json(result);
    } catch (err) {
        if (err instanceof WorkflowError) {
            return res.status(err.httpStatus).json({ message: err.message });
        }
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;