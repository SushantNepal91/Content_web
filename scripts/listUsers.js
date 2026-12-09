const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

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

    await mongoose.connect(uri, { dbName: undefined });
    const users = await mongoose.connection.collection('users').find({}, { projection: { email: 1, role: 1, isActive: 1, password: 1 } }).toArray();
    console.log('Users:', JSON.stringify(users, null, 2));
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error listing users:', err);
    process.exit(1);
  }
}

main();
