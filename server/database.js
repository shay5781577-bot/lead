const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dbPath = path.join(__dirname, 'database.sqlite');
let db;

const init = () => {
  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening database:', err.message);
    } else {
      console.log('Connected to SQLite database');
      createTables();
      seedData();
    }
  });
};

const createTables = () => {
  // טבלת מוצרים
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // טבלת נציגים
  db.run(`
    CREATE TABLE IF NOT EXISTS representatives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      products TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // טבלת לידים
    db.run(`
      CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
          id_number TEXT,
          phone TEXT,
          email TEXT,
          relationship TEXT,
          product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      representative_id INTEGER,
      status TEXT DEFAULT 'new',
      created_by TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (representative_id) REFERENCES representatives(id)
    )
  `, (err) => {
      if (err) {
        console.error('Error creating leads table:', err);
      } else {
        // הוספת עמודת relationship אם היא לא קיימת
        db.run('ALTER TABLE leads ADD COLUMN relationship TEXT', (alterErr) => {
          if (alterErr && !alterErr.message.includes('duplicate column')) {
            console.error('Error adding relationship column:', alterErr);
          }
        });
      }
    });

  // טבלת סטטוסים של לידים
  db.run(`
    CREATE TABLE IF NOT EXISTS lead_status_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id TEXT NOT NULL,
      status TEXT NOT NULL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (lead_id) REFERENCES leads(id)
    )
  `);
};

const seedData = () => {
  // הוספת מוצרים לדוגמה
  db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
    if (err) {
      console.error('Error checking products:', err);
      return;
    }
    if (row.count === 0) {
      const products = [
        ['ביטוח רכב', 'ביטוח'],
        ['ביטוח דירה', 'ביטוח'],
        ['ביטוח חיים', 'ביטוח'],
        ['ביטוח בריאות', 'ביטוח'],
        ['ביטוח עסק', 'ביטוח']
      ];
      
      const stmt = db.prepare('INSERT INTO products (name, category) VALUES (?, ?)');
      products.forEach(product => {
        stmt.run(product);
      });
      stmt.finalize();
      
      console.log('Products seeded');
    }
  });

  // הוספת נציגים לדוגמה
  db.get('SELECT COUNT(*) as count FROM representatives', (err, row) => {
    if (err) {
      console.error('Error checking representatives:', err);
      return;
    }
    if (row.count === 0) {
      const representatives = [
        ['דוד כהן', 'david@example.com', '050-1234567', '1,2'],
        ['שרה לוי', 'sara@example.com', '052-9876543', '3,4'],
        ['מיכל רוזן', 'michal@example.com', '054-5555555', '1,2,5']
      ];
      
      const stmt = db.prepare('INSERT INTO representatives (name, email, phone, products) VALUES (?, ?, ?, ?)');
      representatives.forEach(rep => {
        stmt.run(rep);
      });
      stmt.finalize();
      
      console.log('Representatives seeded');
    }
  });
};

const getDb = () => db;

const close = () => {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err.message);
      } else {
        console.log('Database connection closed');
      }
    });
  }
};

module.exports = {
  init,
  getDb,
  close
};

