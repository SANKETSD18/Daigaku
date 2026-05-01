import { pgTable, text, timestamp, uuid, integer } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// 1. COLLEGES TABLE
export const colleges = pgTable('colleges', {
  id: uuid('id').default(sql`gen_random_uuid()`).primaryKey(),
  college_name: text('college_name').notNull(),
  created_by: uuid('created_by').notNull(), // Points to users.id
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. USERS TABLE
export const users = pgTable('users', {
  id: uuid('id').default(sql`gen_random_uuid()`).primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password_hash: text('password_hash').notNull(),
  role: text('role').notNull(), // 'super_admin', 'college_admin', 'teacher', 'student'
  college_id: uuid('college_id').references(() => colleges.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 3. COURSES TABLE
export const courses = pgTable('courses', {
  id: uuid('id').default(sql`gen_random_uuid()`).primaryKey(),
  college_id: uuid('college_id').references(() => colleges.id, { onDelete: 'cascade' }).notNull(),
  course_name: text('course_name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 4. SUBJECTS TABLE
export const subjects = pgTable('subjects', {
  id: uuid('id').default(sql`gen_random_uuid()`).primaryKey(),
  course_id: uuid('course_id').references(() => courses.id, { onDelete: 'cascade' }).notNull(),
  semester: integer('semester').notNull(),
  subject_name: text('subject_name').notNull(),
  teacher_id: uuid('teacher_id').references(() => users.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 5. SUBJECT ENROLLMENTS TABLE (Student ↔ Subject)
export const subject_enrollments = pgTable('subject_enrollments', {
  id: uuid('id').default(sql`gen_random_uuid()`).primaryKey(),
  subject_id: uuid('subject_id').references(() => subjects.id, { onDelete: 'cascade' }).notNull(),
  student_id: uuid('student_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  enrolledAt: timestamp('enrolled_at').defaultNow().notNull(),
});
