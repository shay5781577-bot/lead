const express = require('express');
const router = express.Router();
const db = require('../database');

// קבלת כל המוצרים
router.get('/', (req, res) => {
  const db_instance = db.getDb();
  
  if (!db_instance) {
    console.error('Database not initialized');
    return res.status(500).json({ error: 'מסד הנתונים לא מוכן' });
  }
  
  db_instance.all(
    'SELECT * FROM products ORDER BY name',
    (err, rows) => {
      if (err) {
        console.error('Error fetching products:', err);
        return res.status(500).json({ error: 'שגיאה בקבלת המוצרים' });
      }
      res.json(rows || []);
    }
  );
});

// קבלת מוצר לפי ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const db_instance = db.getDb();
  
  if (!db_instance) {
    console.error('Database not initialized');
    return res.status(500).json({ error: 'מסד הנתונים לא מוכן' });
  }
  
  db_instance.get(
    'SELECT * FROM products WHERE id = ?',
    [id],
    (err, row) => {
      if (err) {
        console.error('Error fetching product:', err);
        return res.status(500).json({ error: 'שגיאה בקבלת המוצר' });
      }
      if (!row) {
        return res.status(404).json({ error: 'מוצר לא נמצא' });
      }
      res.json(row);
    }
  );
});

module.exports = router;

