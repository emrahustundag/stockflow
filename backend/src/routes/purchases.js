const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { logActivity } = require('../middleware/activity');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, s.name AS supplier_name, u.name AS user_name
      FROM purchases p
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      LEFT JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
      LIMIT 200
    `);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const purchase = await pool.query(`
      SELECT p.*, s.name AS supplier_name, s.email AS supplier_email, s.address AS supplier_address, u.name AS user_name
      FROM purchases p
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      LEFT JOIN users u ON p.user_id = u.id
      WHERE p.id=$1
    `, [req.params.id]);
    if (!purchase.rows.length) return res.status(404).json({ error: 'Purchase not found' });

    const items = await pool.query(`
      SELECT pi.*, pr.name AS product_name, pr.sku AS product_sku
      FROM purchase_items pi
      JOIN products pr ON pi.product_id = pr.id
      WHERE pi.purchase_id=$1
    `, [req.params.id]);

    res.json({ ...purchase.rows[0], items: items.rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  const { supplier_id, items, tax_rate = 0, notes } = req.body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'At least one item is required' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const subtotal = items.reduce((sum, i) => sum + i.quantity * parseFloat(i.unit_cost), 0);
    const tax = subtotal * (parseFloat(tax_rate) / 100);
    const total = subtotal + tax;

    const refNumber = `PO-${Date.now()}`;
    const purchase = await client.query(`
      INSERT INTO purchases (reference_number, supplier_id, subtotal, tax, total, user_id, notes)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *
    `, [refNumber, supplier_id || null, subtotal, tax, total, req.user.id, notes]);

    for (const item of items) {
      const lineTotal = item.quantity * parseFloat(item.unit_cost);
      await client.query(
        'INSERT INTO purchase_items (purchase_id, product_id, quantity, unit_cost, total) VALUES ($1,$2,$3,$4,$5)',
        [purchase.rows[0].id, item.product_id, item.quantity, item.unit_cost, lineTotal]
      );
      await client.query('UPDATE products SET quantity = quantity + $1, cost_price = $2 WHERE id=$3', [item.quantity, item.unit_cost, item.product_id]);
      await client.query(
        'INSERT INTO stock_movements (product_id, type, quantity, reference_type, reference_id, note, user_id) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [item.product_id, 'in', item.quantity, 'purchase', purchase.rows[0].id, `Purchase ${refNumber}`, req.user.id]
      );
    }

    await client.query('COMMIT');
    await logActivity(req.user.id, 'create', 'purchase', purchase.rows[0].id, `Created purchase ${refNumber} — total $${total.toFixed(2)} (${items.length} item(s))`);
    res.status(201).json(purchase.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
