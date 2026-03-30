const mysql = require('mysql2/promise');

async function createTables() {
  try {
    const connection = await mysql.createConnection({
      host: '127.0.0.1',
      port: 3306,
      user: 'root',
      password: '',
      database: 'monetra'
    });
    
    console.log('Connected to MySQL. Creating tables...');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`User\` (
          \`id\` VARCHAR(191) NOT NULL,
          \`email\` VARCHAR(191) NOT NULL,
          \`password\` VARCHAR(191) NOT NULL,
          \`name\` VARCHAR(191) NOT NULL,
          \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
          UNIQUE INDEX \`User_email_key\`(\`email\`),
          PRIMARY KEY (\`id\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`Transaction\` (
          \`id\` VARCHAR(191) NOT NULL,
          \`type\` ENUM('INCOME', 'EXPENSE') NOT NULL,
          \`amount\` DOUBLE NOT NULL,
          \`category\` VARCHAR(191) NOT NULL,
          \`description\` VARCHAR(191) NULL,
          \`date\` DATETIME(3) NOT NULL,
          \`userId\` VARCHAR(191) NOT NULL,
          \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
          PRIMARY KEY (\`id\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);

    // Check if foreign key exists to avoid error on rerun
    try {
      await connection.query(`
        ALTER TABLE \`Transaction\` ADD CONSTRAINT \`Transaction_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;
      `);
    } catch (fkError) {
      if (fkError.code !== 'ER_DUP_KEYNAME' && fkError.code !== 'ER_FK_DUP_NAME') {
        console.log('Foreign key likely exists already or could not be created:', fkError.message);
      }
    }

    console.log('Tables User and Transaction successfully created in `monetra` database!');
    await connection.end();
  } catch (error) {
    console.error('Failed to create tables:', error);
    process.exit(1);
  }
}

createTables();
