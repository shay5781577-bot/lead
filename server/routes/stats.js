const express = require('express');
const router = express.Router();
const db = require('../database');

// קבלת סטטיסטיקות כלליות
router.get('/', (req, res) => {
  const { created_by, period } = req.query; // period: 'month' or 'all'
  const db_instance = db.getDb();
  
  if (!db_instance) {
    return res.status(500).json({ error: 'מסד הנתונים לא מוכן' });
  }

  let dateFilter = '';
  if (period === 'month') {
    dateFilter = "AND datetime(created_at) >= datetime('now', '-1 month')";
  }

  let userFilter = '';
  if (created_by) {
    userFilter = `AND created_by = '${created_by}'`;
  }

  // ספירת לידים חדשים
  db_instance.get(
    `SELECT COUNT(*) as count FROM leads WHERE status = 'new' ${dateFilter} ${userFilter}`,
    (err, newLeads) => {
      if (err) {
        return res.status(500).json({ error: 'שגיאה בקבלת נתונים' });
      }

      // ספירת הצעות שנפתחו
      db_instance.get(
        `SELECT COUNT(*) as count FROM leads WHERE status IN ('contacted', 'quote_sent') ${dateFilter} ${userFilter}`,
        (err, quotesSent) => {
          if (err) {
            return res.status(500).json({ error: 'שגיאה בקבלת נתונים' });
          }

          // ספירת פוליסות שנרכשו
          db_instance.get(
            `SELECT COUNT(*) as count FROM leads WHERE status = 'purchased' ${dateFilter} ${userFilter}`,
            (err, purchased) => {
              if (err) {
                return res.status(500).json({ error: 'שגיאה בקבלת נתונים' });
              }

              // ספירת כל הלידים
              db_instance.get(
                `SELECT COUNT(*) as count FROM leads WHERE 1=1 ${dateFilter} ${userFilter}`,
                (err, totalLeads) => {
                  if (err) {
                    return res.status(500).json({ error: 'שגיאה בקבלת נתונים' });
                  }

                  res.json({
                    newLeads: newLeads.count,
                    quotesSent: quotesSent.count,
                    purchased: purchased.count,
                    totalLeads: totalLeads.count
                  });
                }
              );
            }
          );
        }
      );
    }
  );
});

// סטטיסטיקות לפי מוצר
router.get('/by-product', (req, res) => {
  const { period } = req.query;
  const db_instance = db.getDb();
  
  if (!db_instance) {
    return res.status(500).json({ error: 'מסד הנתונים לא מוכן' });
  }

  let dateFilter = '';
  if (period === 'month') {
    dateFilter = "AND datetime(l.created_at) >= datetime('now', '-1 month')";
  }

  db_instance.all(
    `SELECT p.name as product_name, 
            COUNT(*) as total_leads,
            SUM(CASE WHEN l.status = 'new' THEN 1 ELSE 0 END) as new_leads,
            SUM(CASE WHEN l.status IN ('contacted', 'quote_sent') THEN 1 ELSE 0 END) as quotes,
            SUM(CASE WHEN l.status = 'purchased' THEN 1 ELSE 0 END) as purchased
     FROM leads l
     JOIN products p ON l.product_id = p.id
     WHERE 1=1 ${dateFilter}
     GROUP BY p.id, p.name
     ORDER BY total_leads DESC`,
    (err, rows) => {
      if (err) {
        console.error('Error fetching product stats:', err);
        return res.status(500).json({ error: 'שגיאה בקבלת נתונים' });
      }
      res.json(rows);
    }
  );
});

module.exports = router;

