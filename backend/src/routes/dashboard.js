const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

router.get('/', async (req, res) => {
  try {
    const [products, lowStock, customers, suppliers, stockValue, salesToday, salesMonth, salesPrev, recentSales, topProducts, salesByDay] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM products'),
      pool.query('SELECT COUNT(*) FROM products WHERE quantity <= min_quantity'),
      pool.query('SELECT COUNT(*) FROM customers'),
      pool.query('SELECT COUNT(*) FROM suppliers'),
      pool.query('SELECT COALESCE(SUM(quantity * cost_price), 0) AS total FROM products'),
      pool.query(`SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS count FROM sales WHERE created_at::date = CURRENT_DATE AND status='completed'`),
      pool.query(`SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS count FROM sales WHERE created_at >= date_trunc('month', CURRENT_DATE) AND status='completed'`),
      pool.query(`SELECT COALESCE(SUM(total), 0) AS total FROM sales WHERE created_at >= date_trunc('month', CURRENT_DATE) - INTERVAL '1 month' AND created_at < date_trunc('month', CURRENT_DATE) AND status='completed'`),
      pool.query(`
        SELECT s.id, s.invoice_number, s.total, s.created_at, c.name AS customer_name
        FROM sales s LEFT JOIN customers c ON s.customer_id = c.id
        ORDER BY s.created_at DESC LIMIT 5
      `),
      pool.query(`
        SELECT p.id, p.name, p.sku, COALESCE(SUM(si.quantity),0) AS sold, COALESCE(SUM(si.total),0) AS revenue
        FROM products p
        LEFT JOIN sale_items si ON si.product_id = p.id
        LEFT JOIN sales s ON s.id = si.sale_id AND s.created_at >= NOW() - INTERVAL '30 days'
        GROUP BY p.id ORDER BY sold DESC LIMIT 5
      `),
      pool.query(`
        SELECT TO_CHAR(d.day, 'YYYY-MM-DD') AS day,
               COALESCE(SUM(s.total), 0) AS total
        FROM generate_series(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, '1 day') AS d(day)
        LEFT JOIN sales s ON s.created_at::date = d.day AND s.status = 'completed'
        GROUP BY d.day ORDER BY d.day
      `),
    ]);

    res.json({
      totals: {
        products: parseInt(products.rows[0].count),
        lowStock: parseInt(lowStock.rows[0].count),
        customers: parseInt(customers.rows[0].count),
        suppliers: parseInt(suppliers.rows[0].count),
        stockValue: parseFloat(stockValue.rows[0].total),
      },
      sales: {
        today: { total: parseFloat(salesToday.rows[0].total), count: parseInt(salesToday.rows[0].count) },
        month: { total: parseFloat(salesMonth.rows[0].total), count: parseInt(salesMonth.rows[0].count) },
        previousMonth: parseFloat(salesPrev.rows[0].total),
      },
      recentSales: recentSales.rows,
      topProducts: topProducts.rows,
      salesByDay: salesByDay.rows.map(r => ({ day: r.day, total: parseFloat(r.total) })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
