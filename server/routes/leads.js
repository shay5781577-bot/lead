const express = require('express');
const router = express.Router();
const db = require('../database');
const { v4: uuidv4 } = require('uuid');

// יצירת ליד חדש
router.post('/', (req, res) => {
  console.log('Received lead creation request:', req.body);
  
  const { first_name, last_name, id_number, phone, email, relationship, product_id, created_by } = req.body;
  
  // בדיקת שדות חובה
  if (!first_name || !first_name.trim()) {
    return res.status(400).json({ error: 'שם פרטי חובה' });
  }
  if (!last_name || !last_name.trim()) {
    return res.status(400).json({ error: 'שם משפחה חובה' });
  }
  if (!product_id) {
    return res.status(400).json({ error: 'יש לבחור מוצר' });
  }

  const db_instance = db.getDb();
  
  if (!db_instance) {
    console.error('Database not ready');
    return res.status(500).json({ error: 'מסד הנתונים לא מוכן' });
  }
  
  // המרת product_id למספר
  const productIdInt = parseInt(product_id);
  if (isNaN(productIdInt)) {
    return res.status(400).json({ error: 'מספר מוצר לא תקין' });
  }
  
  // קבלת שם המוצר
  db_instance.get('SELECT name FROM products WHERE id = ?', [productIdInt], (err, product) => {
    if (err) {
      console.error('Error fetching product:', err);
      return res.status(500).json({ error: 'שגיאה בקבלת פרטי מוצר' });
    }
    if (!product) {
      return res.status(404).json({ error: 'מוצר לא נמצא' });
    }

    // קבלת נציג לפי מוצר
    db_instance.get(
      `SELECT id FROM representatives 
       WHERE products LIKE ? OR products LIKE ? OR products LIKE ?
       LIMIT 1`,
      [`%${productIdInt}%`, `${productIdInt},%`, `%,${productIdInt}`],
      (err, representative) => {
        if (err) {
          console.error('Error finding representative:', err);
        }

        const leadId = uuidv4();
        const representativeId = representative ? representative.id : null;

        // יצירת הליד
        db_instance.run(
          `INSERT INTO leads (id, first_name, last_name, id_number, phone, email, relationship,
           product_id, product_name, representative_id, created_by, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
          [
            leadId, 
            first_name.trim(), 
            last_name.trim(), 
            id_number ? id_number.trim() : null, 
            phone ? phone.trim() : null, 
            email ? email.trim() : null, 
            relationship ? relationship.trim() : null,
            productIdInt, 
            product.name, 
            representativeId, 
            created_by || 'anonymous'
          ],
          function(err) {
            if (err) {
              console.error('Error creating lead:', err);
              console.error('SQL error details:', err.message);
              return res.status(500).json({ error: 'שגיאה ביצירת הליד: ' + err.message });
            }

            // הוספת היסטוריית סטטוס
            db_instance.run(
              'INSERT INTO lead_status_history (lead_id, status, notes) VALUES (?, ?, ?)',
              [leadId, 'new', 'ליד חדש נוצר'],
              (historyErr) => {
                if (historyErr) {
                  console.error('Error creating status history:', historyErr);
                }
              }
            );

            console.log('Lead created successfully:', leadId);
            res.status(201).json({
              success: true,
              message: 'הליד נוצר בהצלחה והועבר לנציג',
              leadId: leadId,
              representativeId: representativeId
            });
          }
        );
      }
    );
  });
});

// קבלת כל הלידים
router.get('/', (req, res) => {
  const db_instance = db.getDb();
  
  if (!db_instance) {
    return res.status(500).json({ error: 'מסד הנתונים לא מוכן' });
  }

  const { created_by } = req.query;
  let query = `SELECT l.*, r.name as representative_name 
               FROM leads l 
               LEFT JOIN representatives r ON l.representative_id = r.id`;
  
  const params = [];
  
  if (created_by) {
    query += ' WHERE l.created_by = ?';
    params.push(created_by);
  }
  
  query += ' ORDER BY l.created_at DESC';

  db_instance.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching leads:', err);
      return res.status(500).json({ error: 'שגיאה בקבלת הלידים' });
    }
    res.json(rows);
  });
});

// עדכון סטטוס ליד
router.patch('/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'סטטוס חובה' });
  }

  const db_instance = db.getDb();
  
  if (!db_instance) {
    return res.status(500).json({ error: 'מסד הנתונים לא מוכן' });
  }

  db_instance.run(
    'UPDATE leads SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, id],
    function(err) {
      if (err) {
        console.error('Error updating lead status:', err);
        return res.status(500).json({ error: 'שגיאה בעדכון הסטטוס' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'ליד לא נמצא' });
      }

      // הוספת היסטוריית סטטוס
      db_instance.run(
        'INSERT INTO lead_status_history (lead_id, status, notes) VALUES (?, ?, ?)',
        [id, status, notes || '']
      );

      res.json({ success: true, message: 'הסטטוס עודכן בהצלחה' });
    }
  );
});

module.exports = router;

