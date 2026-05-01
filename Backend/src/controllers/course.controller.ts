import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { courses, subjects, users } from '../db/schema.js';
import { eq } from 'drizzle-orm';

// ─── COURSES ─────────────────────────────────────────────────────────────────

export const createCourse = async (req: Request, res: Response) => {
  try {
    const { course_name, collegeId } = req.body;

    if (!course_name || !collegeId) {
      return res.status(400).json({ error: 'course_name and collegeId are required' });
    }

    const newCourse = await db.insert(courses).values({
      course_name,
      college_id: collegeId as string,
    }).returning();

    res.status(201).json({
      message: 'Course created successfully',
      course: newCourse[0],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getCourses = async (req: Request, res: Response) => {
  try {
    const { collegeId } = req.params;

    if (!collegeId) {
      return res.status(400).json({ error: 'College ID is required' });
    }

    const coursesList = await db.select()
      .from(courses)
      .where(eq(courses.college_id, collegeId as string));

    res.json(coursesList);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// ─── SUBJECTS ─────────────────────────────────────────────────────────────────

export const createSubject = async (req: Request, res: Response) => {
  try {
    const { subject_name, semester, courseId, teacherId } = req.body;

    if (!subject_name || !courseId || semester == null) {
      return res.status(400).json({ error: 'subject_name, courseId, and semester are required' });
    }

    const newSubject = await db.insert(subjects).values({
      subject_name,
      semester: Number(semester),
      course_id: courseId as string,
      teacher_id: teacherId as string,
    }).returning();

    res.status(201).json({
      message: 'Subject created successfully',
      subject: newSubject[0],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getSubjects = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;

    if (!courseId) {
      return res.status(400).json({ error: 'Course ID is required' });
    }

    const subjectsList = await db.select({
      id: subjects.id,
      subject_name: subjects.subject_name,
      semester: subjects.semester,
      teacherId: subjects.teacher_id,
      teacherName: users.name,
    })
    .from(subjects)
    .leftJoin(users, eq(subjects.teacher_id, users.id))
    .where(eq(subjects.course_id, courseId as string));

    res.json(subjectsList);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateSubject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { subject_name, semester, teacherId } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Subject ID is required' });
    }

    const updateData: Record<string, any> = {};
    if (subject_name != null) updateData.subject_name = subject_name;
    if (semester != null) updateData.semester = Number(semester);
    if (teacherId !== undefined) updateData.teacher_id = teacherId || null;

    await db.update(subjects)
      .set(updateData)
      .where(eq(subjects.id, id as string));

    res.json({ message: 'Subject updated successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getTeacherSubjects = async (req: Request, res: Response) => {
  try {
    const { teacherId } = req.params;

    if (!teacherId) {
      return res.status(400).json({ error: 'Teacher ID is required' });
    }

    const assignedSubjects = await db.select({
      id: subjects.id,
      subject_name: subjects.subject_name,
      semester: subjects.semester,
      courseName: courses.course_name,
    })
    .from(subjects)
    .innerJoin(courses, eq(subjects.course_id, courses.id))
    .where(eq(subjects.teacher_id, teacherId as string));

    res.json(assignedSubjects);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
