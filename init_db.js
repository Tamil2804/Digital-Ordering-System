const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

// Make sure 'db' directory exists
if (!fs.existsSync('./db')) {
  fs.mkdirSync('./db');
}

const db = new sqlite3.Database('./db/database.sqlite');

db.serialize(() => {
  // Create cart table if it doesn't exist
  db.run(`CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1
  )`, (err) => {
    if (err) {
      console.error("❌ Error creating 'cart' table:", err.message);
    } else {
      console.log("✅ 'cart' table created successfully!");
    }
  });

  // Create inventory table if it doesn't exist
  db.run(`CREATE TABLE IF NOT EXISTS inventory (
    name TEXT PRIMARY KEY,
    available INTEGER DEFAULT 1
  )`, (err) => {
    if (err) {
      console.error("❌ Error creating 'inventory' table:", err.message);
    } else {
      console.log("✅ 'inventory' table created successfully!");
    }
  });

  // Insert sample inventory data if the table is empty
  const sampleItems = [
    "Idly", "Dosa", "Pongal", "Chapati", "Fried Rice", "Biryani", "Non-Meals", "Poratta",
    "Noodles", "Manchurian", "Dumplings", "Ma Po Tofu", "Sweet and Sour Pork", "Kung Pao Chicken",
    "Spring Rolls", "Hot Pot", "Ramyeon", "Tteokbokki", "Korean Fried Chicken", "Sushi", "Kimchi",
    "Hotteok", "Chimaek", "Japchae", "Spaghetti", "Ribollita", "Polenta", "Focaccia", "Panzerotto",
    "Lasagna", "Gnocchi", "Arancini", "Yong-Tau-Foo", "Satay", "Roti jala", "Nasi Lemak", "Murtabak",
    "Maggie mee goreng", "Curry Laksa", "Pan mee", "Apple", "Grape", "Mango", "Orange", "Pineapple",
    "Sapota", "Watermelon", "Sugarcane", "Vanilla", "Chocolate", "Raspberry", "Butterscotch", "Strawberry",
    "Casatta", "Red Velvet", "Blackcurrant", "Bucket Biryani", "Fried rice combo", "Kfc combo", "Non-veg meal",
    "Pizza combo", "Platter Italian", "Korean combo", "Buy 1 get 1", "Gulab jam", "Tiramisu", "Apple pie",
    "Truffle", "Sizzling Brownie", "Lemon tart", "Sundae", "Chocolate mousse"
  ];

  // Insert data into inventory if it is empty
  db.all('SELECT COUNT(*) AS count FROM inventory', (err, rows) => {
    if (err) {
      console.error("❌ Error checking inventory table:", err.message);
      db.close(); // Close the DB connection if there's an error
    } else {
      const count = rows[0].count;

      if (count === 0) {
        // Insert all sample items with available = 1 (available in inventory)
        const stmt = db.prepare('INSERT OR IGNORE INTO inventory (name, available) VALUES (?, ?)');
        sampleItems.forEach(item => {
          stmt.run(item, 1); // Run the insert statement
        });
        stmt.finalize(() => {
          console.log("✅ Sample inventory data inserted successfully!");
          db.close(); // Close the DB connection after finalizing the statement
        });
      } else {
        console.log("✅ Inventory table already populated.");
        db.close(); // Close the DB connection if inventory is already populated
      }
    }
  });
});
