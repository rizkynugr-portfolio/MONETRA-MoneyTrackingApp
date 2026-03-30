const mysql = require('mysql2/promise');
(async () => {
  const db = await mysql.createConnection({ host: '127.0.0.1', user: 'root', database: 'monetra' });
  try {
     await db.query("ALTER TABLE `User` ADD COLUMN `role` ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER'");
     console.log('Table User altered successfully.');
  } catch (e) {
     console.log(e.message);
  }
  process.exit(0);
})();
