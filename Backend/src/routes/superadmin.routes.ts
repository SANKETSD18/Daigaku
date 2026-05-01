import { Router } from 'express';
import { createCollege, getAllColleges, getCollegeMembers, updateUserDetails, bulkDeleteColleges } from '../controllers/superadmin.controller.js';

const router = Router();

router.post('/create-college', createCollege);
router.get('/colleges', getAllColleges);
router.get('/:college_id/members', getCollegeMembers);
router.put('/users/:userId/details', updateUserDetails);
router.post('/colleges/bulk-delete', bulkDeleteColleges);

export default router;
