const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const db = new sqlite3.Database('./db/database.sqlite', err => {
  if (err) console.error("❌ DB connection error:", err.message);
  else console.log("✅ Connected to SQLite DB");
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS cart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS inventory (
      name TEXT PRIMARY KEY,
      available INTEGER NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cart_id INTEGER,
      status TEXT NOT NULL DEFAULT 'pending',
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'start.html'));
});

// ────── Cart Routes ──────

app.get('/cart', (req, res) => {
  db.all('SELECT * FROM cart', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/cart', (req, res) => {
  const { name, price } = req.body;
  db.run('INSERT INTO cart (name, price, quantity) VALUES (?, ?, 1)', [name, price], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Item added', id: this.lastID });
  });
});

app.put('/cart/:id', (req, res) => {
  const { name, price, quantity } = req.body;
  db.run('UPDATE cart SET name = ?, price = ?, quantity = ? WHERE id = ?', [name, price, quantity, req.params.id], err => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Item updated' });
  });
});

app.delete('/cart/:id', (req, res) => {
  db.run('DELETE FROM cart WHERE id = ?', [req.params.id], err => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Item deleted' });
  });
});

// Fetch all orders (for admin)
app.get('/orders', (req, res) => {
  db.all('SELECT * FROM orders ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Mark order as ready
app.post('/order/ready/:id', (req, res) => {
  const id = req.params.id;
  db.run('UPDATE orders SET status = ? WHERE id = ?', ['ready', id], err => {
    if (err) return res.status(500).json({ message: 'Failed to update order' });
    res.json({ message: `Order #${id} marked as ready` });
  });
});



// ────── Order Route ──────

app.post('/order', (req, res) => {
  const { phone, proceedAnyway } = req.body;

  db.all('SELECT * FROM cart', (err, cartItems) => {
    if (err) {
      console.error("Error fetching cart:", err);
      return res.status(500).json({ status: 'error', message: err.message });
    }

    if (cartItems.length === 0) {
      return res.status(400).json({ status: 'empty', message: 'Your cart is empty' });
    }

    (async () => {
      try {
        const unavailableItems = [];

        for (const item of cartItems) {
          const row = await new Promise((resolve, reject) => {
            db.get('SELECT available FROM inventory WHERE name = ?', [item.name], (err, row) => {
              if (err) reject(err);
              else resolve(row);
            });
          });

          if (!row || row.available === 0) {
            unavailableItems.push(item);
          }
        }

        if (unavailableItems.length > 0 && !proceedAnyway) {
          return res.json({ 
            status: 'partial', 
            unavailableItems,
            message: 'Some items are unavailable'
          });
        }

        const itemsToOrder = proceedAnyway
          ? cartItems.filter(item => !unavailableItems.some(u => u.name === item.name))
          : cartItems;

        if (itemsToOrder.length === 0) {
          return res.status(400).json({ status: 'empty', message: 'No items available to order' });
        }

        db.run('INSERT INTO orders (status, phone) VALUES (?, ?)', ['confirmed', phone || null], function (err) {
          if (err) {
            return res.status(500).json({ status: 'error', message: err.message });
          }

          const orderId = this.lastID;
          const placeholders = itemsToOrder.map(() => '?').join(',');
          const itemNames = itemsToOrder.map(i => i.name);

          db.run(`DELETE FROM cart WHERE name IN (${placeholders})`, itemNames, (err) => {
            if (err) {
              return res.status(500).json({ status: 'error', message: err.message });
            }

            return res.json({
              status: 'confirmed',
              orderId,
              message: proceedAnyway ? 'Order placed without unavailable items' : 'Order placed successfully'
            });
          });
        });
      } catch (error) {
        return res.status(500).json({ status: 'error', message: error.message });
      }
    })();
  });
});



// ────── AI Smart Picks Route ──────
const { recommendDishes } = require('./lib/recommendation');

app.get('/api/recommendations', (req, res) => {
  const prefs = {
    mood: req.query.mood || '',
    budget: req.query.budget ? Number(req.query.budget) : null,
    vegOnly: req.query.vegOnly === 'true',
  };
  res.json(recommendDishes(prefs, 5));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
