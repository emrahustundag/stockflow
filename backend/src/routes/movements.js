const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

router.get('/', async (req, res) => {
  const { product_id, limit = 100 } = req.query;
  try {
    let query = `
      SELECT m.*, p.name AS product_name, u.name AS user_name
      FROM stock_movements m
      JOIN products p ON m.product_id = p.id
      LEFT JOIN users u ON m.user_id = u.id
    `;
    const params = [];
    if (product_id) { query += ' WHERE m.product_id = $1'; params.push(product_id); }
    query += ` ORDER BY m.created_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  const { product_id, type, quantity, note } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const product = await client.query('SELECT quantity FROM products WHERE id=$1 FOR UPDATE', [product_id]);
    if (!product.rows.length) throw new Error('Product not found');

    const currentQty = product.rows[0].quantity;
    if (type === 'out' && currentQty < quantity) throw new Error('Insufficient stock');

    const newQty = type === 'in' ? currentQty + quantity : currentQty - quantity;
    await client.query('UPDATE products SET quantity=$1 WHERE id=$2', [newQty, product_id]);

    const result = await client.query(
      'INSERT INTO stock_movements (product_id, type, quantity, note, user_id) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [product_id, type, quantity, note, req.user.id]
    );

    await client.query('COMMIT');
    res.status(201).json({ movement: result.rows[0], new_quantity: newQty });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally { client.release(); }
});

module.exports = router;
