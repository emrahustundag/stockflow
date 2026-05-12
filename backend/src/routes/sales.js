const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { logActivity } = require('../middleware/activity');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, c.name AS customer_name, u.name AS user_name
      FROM sales s
      LEFT JOIN customers c ON s.customer_id = c.id
      LEFT JOIN users u ON s.user_id = u.id
      ORDER BY s.created_at DESC
      LIMIT 200
    `);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const sale = await pool.query(`
      SELECT s.*, c.name AS customer_name, c.email AS customer_email, c.address AS customer_address, u.name AS user_name
      FROM sales s
      LEFT JOIN customers c ON s.customer_id = c.id
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.id=$1
    `, [req.params.id]);
    if (!sale.rows.length) return res.status(404).json({ error: 'Sale not found' });

    const items = await pool.query(`
      SELECT si.*, p.name AS product_name, p.sku AS product_sku
      FROM sale_items si
      JOIN products p ON si.product_id = p.id
      WHERE si.sale_id=$1
    `, [req.params.id]);

    res.json({ ...sale.rows[0], items: items.rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  const { customer_id, items, tax_rate = 0, discount = 0, notes } = req.body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'At least one item is required' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (const item of items) {
      const stock = await client.query('SELECT quantity, name FROM products WHERE id=$1 FOR UPDATE', [item.product_id]);
      if (!stock.rows.length) throw new Error(`Product ${item.product_id} not found`);
      if (stock.rows[0].quantity < item.quantity) throw new Error(`Insufficient stock for "${stock.rows[0].name}"`);
    }

    const subtotal = items.reduce((sum, i) => sum + i.quantity * parseFloat(i.unit_price), 0);
    const tax = subtotal * (parseFloat(tax_rate) / 100);
    const total = subtotal + tax - parseFloat(discount || 0);

    const invoiceNumber = `INV-${Date.now()}`;
    const sale = await client.query(`
      INSERT INTO sales (invoice_number, customer_id, subtotal, tax, discount, total, user_id, notes)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *
    `, [invoiceNumber, customer_id || null, subtotal, tax, discount || 0, total, req.user.id, notes]);

    for (const item of items) {
      const lineTotal = item.quantity * parseFloat(item.unit_price);
      await client.query(
        'INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, total) VALUES ($1,$2,$3,$4,$5)',
        [sale.rows[0].id, item.product_id, item.quantity, item.unit_price, lineTotal]
      );
      await client.query('UPDATE products SET quantity = quantity - $1 WHERE id=$2', [item.quantity, item.product_id]);
      await client.query(
        'INSERT INTO stock_movements (product_id, type, quantity, reference_type, reference_id, note, user_id) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [item.product_id, 'out', item.quantity, 'sale', sale.rows[0].id, `Sale ${invoiceNumber}`, req.user.id]
      );
    }

    await client.query('COMMIT');
    await logActivity(req.user.id, 'create', 'sale', sale.rows[0].id, `Created sale ${invoiceNumber} — total $${total.toFixed(2)} (${items.length} item(s))`);
    res.status(201).json(sale.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
