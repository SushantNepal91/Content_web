const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function main() {
  try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    let env = '';
    if (fs.existsSync(envPath)) env = fs.readFileSync(envPath, 'utf8');
    const match = env.match(/MONGODB_URI=(.*)/);
    const uri = match ? match[1].trim() : process.env.MONGODB_URI;

    if (!uri) {
      console.error('MONGODB_URI not found in .env.local or environment');
      process.exit(2);
    }

    await mongoose.connect(uri);

    const usersColl = mongoose.connection.collection('users');

    const email = 'admin@palatejournal.com';
    const existing = await usersColl.findOne({ email: email.toLowerCase() });
    if (existing) {
      console.log('Admin already exists:', existing.email);
      await mongoose.disconnect();
      process.exit(0);
    }

    const passwordPlain = 'Admin@123456';
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(passwordPlain, salt);

    const now = new Date();
    const doc = {
      name: 'Super Admin',
      email: email.toLowerCase(),
      password: passwordHash,
      role: 'super_admin',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    const res = await usersColl.insertOne(doc);
    console.log('Inserted admin id:', res.insertedId.toString());
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin:', err);
    process.exit(1);
  }
}

main();
