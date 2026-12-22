const mysql = require('mysql2');
const fs = require('fs');

// Read SQL file
const schema = fs.readFileSync('schema.sql', 'utf8');

// Connect to MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'yourUsername',
  password: 'yourPassword',
  database: 'yourDatabaseName'
});

db.connect((err) => {
  if (err) throw err;
  console.log("✅ Connected to MySQL!");

  db.query(schema, (err, result) => {
    if (err) throw err;
    console.log("✅ Tables created successfully!");
    db.end();
  });
});
