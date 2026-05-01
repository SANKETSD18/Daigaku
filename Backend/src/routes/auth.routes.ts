import { Router } from 'express';
import { signup, login, getStats, getMembers } from '../controllers/auth.controller.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/stats/:college_id', getStats);
router.get('/members/:college_id/:role', getMembers);

export default router;
