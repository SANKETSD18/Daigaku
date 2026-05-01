import { Router } from 'express';
import { createCourse, getCourses, createSubject, getSubjects, updateSubject, getTeacherSubjects } from '../controllers/course.controller.js';

const router = Router();

router.post('/', createCourse);
router.get('/:collegeId', getCourses);
router.post('/subjects', createSubject);
router.get('/subjects/:courseId', getSubjects);
router.put('/subjects/:id', updateSubject);
router.get('/teacher/:teacherId', getTeacherSubjects);

export default router;
