import { db } from './index.js';
import { users } from './schema.js';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function seed() {
  try {
    const email = 'admin@gmail.com';
    const password = '7869529857';
    const fullName = 'Super Admin';

    console.log('Checking if Super Admin exists...');
    const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (existingUser.length > 0) {
      console.log('Super Admin already exists.');
      process.exit(0);
    }

    console.log('Hashing password...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    console.log('Creating Super Admin...');
    await db.insert(users).values({
      full_name: fullName,
      email: email,
      password: hashedPassword,
      global_role: 'super_admin',
    });

    console.log('Super Admin created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
}

seed();
