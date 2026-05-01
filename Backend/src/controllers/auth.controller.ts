import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { users, colleges } from '../db/schema.js';
import { eq, and, sql } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { loginSchema, signupSchema } from '../validations/auth.validation.js';

export const login = async (req: Request, res: Response) => {
  try {
    const { error } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { email, password } = req.body;
    
    const userResult = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (userResult.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = userResult[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { password_hash: _, ...userWithoutPassword } = user;
    
    res.json({ 
      message: 'Login successful', 
      user: userWithoutPassword,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const signup = async (req: Request, res: Response) => {
  try {
    const { error } = signupSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { name, email, password, role, college_id } = req.body;
    
    const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await db.insert(users).values({
      name,
      email,
      password_hash: hashedPassword,
      role,
      college_id: college_id || null,
    }).returning();

    const { password_hash: _, ...userWithoutPassword } = newUser[0];
    res.status(201).json({ 
      message: 'User registered successfully', 
      user: userWithoutPassword,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getStats = async (req: Request, res: Response) => {
  try {
    const college_id = req.params.college_id as string;
    
    const teacherCount = await db.select({ count: sql<number>`count(*)` })
      .from(users)
      .where(and(eq(users.college_id, college_id), eq(users.role, 'teacher')));

    const studentCount = await db.select({ count: sql<number>`count(*)` })
      .from(users)
      .where(and(eq(users.college_id, college_id), eq(users.role, 'student')));

    res.json({ 
      teachers: Number(teacherCount[0].count), 
      students: Number(studentCount[0].count) 
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getMembers = async (req: Request, res: Response) => {
  try {
    const college_id = req.params.college_id as string;
    const role = req.params.role as string;

    const membersList = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(and(eq(users.college_id, college_id), eq(users.role, role)));

    res.json(membersList);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
