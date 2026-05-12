const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { logActivity } = require('../middleware/activity');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM suppliers ORDER BY name');
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM suppliers WHERE id=$1', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Supplier not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  const { name, contact_name, email, phone, address, tax_id, notes } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO suppliers (name, contact_name, email, phone, address, tax_id, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [name, contact_name, email, phone, address, tax_id, notes]
    );
    await logActivity(req.user.id, 'create', 'supplier', result.rows[0].id, `Created supplier "${name}"`);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', async (req, res) => {
  const { name, contact_name, email, phone, address, tax_id, notes } = req.body;
  try {
    const result = await pool.query(
      `UPDATE suppliers SET name=$1, contact_name=$2, email=$3, phone=$4, address=$5, tax_id=$6, notes=$7
       WHERE id=$8 RETURNING *`,
      [name, contact_name, email, phone, address, tax_id, notes, req.params.id]
    );
    await logActivity(req.user.id, 'update', 'supplier', req.params.id, `Updated supplier "${name}"`);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const before = await pool.query('SELECT name FROM suppliers WHERE id=$1', [req.params.id]);
    await pool.query('DELETE FROM suppliers WHERE id=$1', [req.params.id]);
    if (before.rows.length) await logActivity(req.user.id, 'delete', 'supplier', req.params.id, `Deleted supplier "${before.rows[0].name}"`);
    res.json({ message: 'Supplier deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
