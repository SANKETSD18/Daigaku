import { db } from './index.js';
import { users } from './schema.js';
import bcrypt from 'bcryptjs';

async function seed() {
  try {
    const email = 'superadmin@gmail.com';
    const password = '7869529857';
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log(`Creating super admin: ${email}...`);

    await db.insert(users).values({
      name: 'Super Admin',
      email: email,
      password_hash: hashedPassword,
      role: 'super_admin',
      college_id: null,
    });

    console.log('Super admin created successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding super admin:', err);
    process.exit(1);
  }
}

seed();
