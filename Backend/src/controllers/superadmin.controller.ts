import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { colleges, users } from '../db/schema.js';
import { eq, sql, count } from 'drizzle-orm';

export const createCollege = async (req: Request, res: Response) => {
  try {
    const { college_name, superadmin_id } = req.body;

    if (!college_name || !superadmin_id) {
      return res.status(400).json({ error: 'College name and Super Admin ID are required' });
    }

    const adminUser = await db.select().from(users).where(eq(users.id, superadmin_id)).limit(1);
    if (!adminUser[0] || adminUser[0].role !== 'super_admin') {
      return res.status(403).json({ error: 'Only Super Admins can create colleges' });
    }

    const newCollege = await db.insert(colleges).values({
      college_name,
      created_by: superadmin_id,
    }).returning();

    res.status(201).json({ 
      message: 'College created successfully', 
      college: newCollege[0] 
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllColleges = async (req: Request, res: Response) => {
  try {
    const allColleges = await db.select({
      id: colleges.id,
      college_name: colleges.college_name,
      createdAt: colleges.createdAt,
      teacherCount: sql<number>`(SELECT count(*) FROM users WHERE users.college_id = colleges.id AND users.role = 'teacher')`.mapWith(Number),
      studentCount: sql<number>`(SELECT count(*) FROM users WHERE users.college_id = colleges.id AND users.role = 'student')`.mapWith(Number),
      adminCount: sql<number>`(SELECT count(*) FROM users WHERE users.college_id = colleges.id AND users.role = 'college_admin')`.mapWith(Number),
    }).from(colleges);

    res.json(allColleges);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getCollegeMembers = async (req: Request, res: Response) => {
  try {
    const college_id = req.params.college_id as string;

    const members = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.college_id, college_id));

    res.json(members);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateUserDetails = async (req: Request, res: Response) => {
  try {
    const userId = req.params.userId as string;
    const { name, email, password } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const updateData: any = { name, email };

    if (password && password.trim() !== '') {
      const bcrypt = await import('bcryptjs');
      updateData.password_hash = await bcrypt.default.hash(password, 10);
    }

    await db.update(users)
      .set(updateData)
      .where(eq(users.id, userId));

    res.json({ message: 'User details updated successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const bulkDeleteColleges = async (req: Request, res: Response) => {
  try {
    const { collegeIds } = req.body;

    if (!collegeIds || !Array.isArray(collegeIds) || collegeIds.length === 0) {
      return res.status(400).json({ error: 'No colleges selected for deletion' });
    }

    const { inArray } = await import('drizzle-orm');

    // Delete all users associated with these colleges
    await db.delete(users).where(inArray(users.college_id, collegeIds));

    // Delete the colleges (courses and subjects will cascade automatically)
    await db.delete(colleges).where(inArray(colleges.id, collegeIds));

    res.json({ message: 'Colleges and associated data deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
