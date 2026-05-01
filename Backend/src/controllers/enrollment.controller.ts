import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { subject_enrollments, users, subjects, courses } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';

// Enroll a student into a subject
export const enrollStudent = async (req: Request, res: Response) => {
  try {
    const { subject_id, student_id } = req.body;

    if (!subject_id || !student_id) {
      return res.status(400).json({ error: 'subject_id and student_id are required' });
    }

    // Check if already enrolled
    const existing = await db
      .select()
      .from(subject_enrollments)
      .where(
        and(
          eq(subject_enrollments.subject_id, subject_id),
          eq(subject_enrollments.student_id, student_id)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Student is already enrolled in this subject' });
    }

    const enrollment = await db
      .insert(subject_enrollments)
      .values({ subject_id, student_id })
      .returning();

    res.status(201).json({
      message: 'Student enrolled successfully',
      enrollment: enrollment[0],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Unenroll a student from a subject
export const unenrollStudent = async (req: Request, res: Response) => {
  try {
    const { subject_id, student_id } = req.body;

    if (!subject_id || !student_id) {
      return res.status(400).json({ error: 'subject_id and student_id are required' });
    }

    await db
      .delete(subject_enrollments)
      .where(
        and(
          eq(subject_enrollments.subject_id, subject_id),
          eq(subject_enrollments.student_id, student_id)
        )
      );

    res.json({ message: 'Student unenrolled successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Get all students enrolled in a specific subject
export const getEnrolledStudents = async (req: Request, res: Response) => {
  try {
    const { subjectId } = req.params;

    const enrolled = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        enrolledAt: subject_enrollments.enrolledAt,
      })
      .from(subject_enrollments)
      .innerJoin(users, eq(subject_enrollments.student_id, users.id))
      .where(eq(subject_enrollments.subject_id, String(subjectId)));

    res.json(enrolled);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Get all subjects a student is enrolled in
export const getStudentEnrollments = async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;

    const enrollments = await db
      .select({
        subjectId: subjects.id,
        subjectName: subjects.subject_name,
        courseName: courses.course_name,
        enrolledAt: subject_enrollments.enrolledAt,
      })
      .from(subject_enrollments)
      .innerJoin(subjects, eq(subject_enrollments.subject_id, subjects.id))
      .innerJoin(courses, eq(subjects.course_id, courses.id))
      .where(eq(subject_enrollments.student_id, String(studentId)));

    res.json(enrollments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
