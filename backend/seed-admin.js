const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function seedAdmin() {
  try {
    const connection = await mysql.createConnection({
      host: '127.0.0.1',
      port: 3306,
      user: 'root',
      password: '',
      database: 'monetra'
    });
    
    console.log('Connected. Seeding admin user...');

    const email = 'admin1@gmail.com';
    const password = 'admin123';
    const name = 'Admin';
    const hashedPassword = await bcrypt.hash(password, 10);
    const id = Date.now().toString(36) + Math.random().toString(36).substring(2);

    await connection.query(
      'INSERT IGNORE INTO `User` (`id`, `email`, `password`, `name`, `updatedAt`) VALUES (?, ?, ?, ?, NOW())',
      [id, email, hashedPassword, name]
    );

    console.log('Admin user seeded successfully!');
    await connection.end();
  } catch (error) {
    console.error('Failed to seed admin:', error);
    process.exit(1);
  }
}

seedAdmin();
