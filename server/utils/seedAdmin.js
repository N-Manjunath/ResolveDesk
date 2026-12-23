import User from '../models/User.js';

export default async function seedAdmin() {
  const { ADMIN_NAME = 'Admin', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
  }

  const email = ADMIN_EMAIL.toLowerCase().trim();
  if (await User.exists({ email })) {
    console.log('A user with this email already exists. Nothing changed.');
    return;
  }

  await User.create({ name: ADMIN_NAME, email, password: ADMIN_PASSWORD, role: 'admin' });
  console.log('Admin created');
}