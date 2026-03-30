const mysql = require('mysql2/promise');

async function createDb() {
  try {
    const connection = await mysql.createConnection({
      host: '127.0.0.1',
      port: 3306,
      user: 'root',
      password: ''
    });
    
    await connection.query('CREATE DATABASE IF NOT EXISTS monetra;');
    console.log('Database monetra created or already exists.');
    await connection.end();
  } catch (error) {
    console.error('Failed to create database', error);
    process.exit(1);
  }
}

createDb();
