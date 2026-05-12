const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { logActivity } = require('../middleware/activity');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.name AS category_name, s.name AS supplier_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      ORDER BY p.name
    `);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/low-stock', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.name AS category_name, s.name AS supplier_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      WHERE p.quantity <= p.min_quantity
      ORDER BY p.quantity ASC
    `);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.name AS category_name, s.name AS supplier_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      WHERE p.id = $1
    `, [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Product not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  const { name, sku, barcode, category_id, supplier_id, quantity, min_quantity, cost_price, unit_price, unit, description } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO products (name, sku, barcode, category_id, supplier_id, quantity, min_quantity, cost_price, unit_price, unit, description)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *
    `, [name, sku, barcode, category_id || null, supplier_id || null, quantity || 0, min_quantity || 5, cost_price || 0, unit_price || 0, unit || 'pcs', description]);
    await logActivity(req.user.id, 'create', 'product', result.rows[0].id, `Created product "${name}" (SKU: ${sku || '—'}) with ${quantity || 0} units`);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', async (req, res) => {
  const { name, sku, barcode, category_id, supplier_id, quantity, min_quantity, cost_price, unit_price, unit, description } = req.body;
  try {
    const result = await pool.query(`
      UPDATE products
      SET name=$1, sku=$2, barcode=$3, category_id=$4, supplier_id=$5, quantity=$6, min_quantity=$7, cost_price=$8, unit_price=$9, unit=$10, description=$11
      WHERE id=$12 RETURNING *
    `, [name, sku, barcode, category_id || null, supplier_id || null, quantity, min_quantity, cost_price, unit_price, unit, description, req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Product not found' });
    await logActivity(req.user.id, 'update', 'product', req.params.id, `Updated product "${name}"`);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const before = await pool.query('SELECT name, sku FROM products WHERE id=$1', [req.params.id]);
    await pool.query('DELETE FROM products WHERE id=$1', [req.params.id]);
    if (before.rows.length) {
      await logActivity(req.user.id, 'delete', 'product', req.params.id, `Deleted product "${before.rows[0].name}" (SKU: ${before.rows[0].sku || '—'})`);
    }
    res.json({ message: 'Product deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
