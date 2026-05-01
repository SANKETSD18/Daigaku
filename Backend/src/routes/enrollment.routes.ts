import { Router } from 'express';
import {
  enrollStudent,
  unenrollStudent,
  getEnrolledStudents,
  getStudentEnrollments,
} from '../controllers/enrollment.controller.js';

const router = Router();

// Admin: enroll/unenroll student in a subject
router.post('/enroll', enrollStudent);
router.post('/unenroll', unenrollStudent);

// Get all students enrolled in a subject
router.get('/subject/:subjectId/students', getEnrolledStudents);

// Get all subjects a student is enrolled in (for student dashboard)
router.get('/student/:studentId', getStudentEnrollments);

export default router;
