import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard } from '../api';
import { colors, formatCurrency, formatDateTime, ui } from '../theme';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.error || 'Failed to load'));
  }, []);

  if (error) return <div style={{ ...ui.card, color: colors.dangerText, background: colors.dangerBg }}>{error}</div>;
  if (!data) return <div style={{ color: colors.textMuted }}>Loading...</div>;

  const growth = data.sales.previousMonth > 0
    ? ((data.sales.month.total - data.sales.previousMonth) / data.sales.previousMonth) * 100
    : null;

  const cards = [
    { label: 'Sales This Month', value: formatCurrency(data.sales.month.total), sub: `${data.sales.month.count} orders`, growth, color: colors.primary, icon: '💰' },
    { label: 'Sales Today', value: formatCurrency(data.sales.today.total), sub: `${data.sales.today.count} orders today`, color: colors.success, icon: '📈' },
    { label: 'Inventory Value', value: formatCurrency(data.totals.stockValue), sub: `${data.totals.products} products`, color: colors.info, icon: '📦' },
    { label: 'Low Stock Alerts', value: data.totals.lowStock, sub: 'items need restocking', color: colors.warning, icon: '⚠️' },
  ];

  const maxDay = Math.max(...data.salesByDay.map(d => d.total), 1);

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={ui.pageTitle}>Dashboard</h1>
        <p style={ui.pageSubtitle}>Real-time inventory and sales overview</p>
      </div>

      <div style={styles.kpiGrid}>
        {cards.map((c) => (
          <div key={c.label} style={ui.card}>
            <div style={styles.kpiHeader}>
              <div style={{ ...styles.kpiIcon, background: `${c.color}15`, color: c.color }}>{c.icon}</div>
              {c.growth != null && (
                <div style={{ ...ui.badge(c.growth >= 0 ? 'success' : 'danger') }}>
                  {c.growth >= 0 ? '▲' : '▼'} {Math.abs(c.growth).toFixed(1)}%
                </div>
              )}
            </div>
            <div style={styles.kpiLabel}>{c.label}</div>
            <div style={styles.kpiValue}>{c.value}</div>
            <div style={styles.kpiSub}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div style={styles.row2}>
        <div style={ui.card}>
          <div style={styles.cardHeader}>
            <div>
              <div style={styles.cardTitle}>Sales — Last 7 Days</div>
              <div style={styles.cardSub}>Daily revenue trend</div>
            </div>
          </div>
          <div style={styles.chart}>
            {data.salesByDay.map((d, i) => {
              const h = (d.total / maxDay) * 100;
              return (
                <div key={i} style={styles.barCol}>
                  <div style={styles.barWrap}>
                    <div style={{ ...styles.bar, height: `${h}%`, background: colors.primary }} title={`${d.day}: ${formatCurrency(d.total)}`} />
                  </div>
                  <div style={styles.barLabel}>{new Date(d.day).toLocaleDateString('en', { weekday: 'short' })}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={ui.card}>
          <div style={styles.cardHeader}>
            <div>
              <div style={styles.cardTitle}>Top Products</div>
              <div style={styles.cardSub}>Last 30 days</div>
            </div>
          </div>
          {data.topProducts.length === 0 || data.topProducts.every(p => p.sold == 0) ? (
            <div style={styles.empty}>No sales data yet</div>
          ) : (
            <div>
              {data.topProducts.map((p) => (
                <div key={p.id} style={styles.topRow}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: colors.textMuted }}>{p.sku || '—'}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{p.sold} sold</div>
                    <div style={{ fontSize: 11, color: colors.textMuted }}>{formatCurrency(p.revenue)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={ui.card}>
        <div style={styles.cardHeader}>
          <div>
            <div style={styles.cardTitle}>Recent Sales</div>
            <div style={styles.cardSub}>Latest 5 transactions</div>
          </div>
          <Link to="/sales" style={styles.viewAll}>View all →</Link>
        </div>
        {data.recentSales.length === 0 ? (
          <div style={styles.empty}>No sales recorded yet</div>
        ) : (
          <table style={ui.table}>
            <thead>
              <tr>
                <th style={ui.th}>Invoice</th>
                <th style={ui.th}>Customer</th>
                <th style={ui.th}>Date</th>
                <th style={{ ...ui.th, textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.recentSales.map((s) => (
                <tr key={s.id}>
                  <td style={ui.td}><strong>{s.invoice_number}</strong></td>
                  <td style={ui.td}>{s.customer_name || 'Walk-in customer'}</td>
                  <td style={{ ...ui.td, color: colors.textMuted }}>{formatDateTime(s.created_at)}</td>
                  <td style={{ ...ui.td, textAlign: 'right', fontWeight: 600 }}>{formatCurrency(s.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const styles = {
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 },
  kpiHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  kpiIcon: { width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 },
  kpiLabel: { fontSize: 13, color: colors.textMuted, fontWeight: 500 },
  kpiValue: { fontSize: 26, fontWeight: 700, color: colors.text, marginTop: 4 },
  kpiSub: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  row2: { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 24 },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: 700, color: colors.text },
  cardSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  chart: { display: 'flex', alignItems: 'flex-end', gap: 14, height: 180 },
  barCol: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' },
  barWrap: { flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' },
  bar: { width: '70%', borderRadius: '6px 6px 0 0', minHeight: 2, transition: 'all 0.3s' },
  barLabel: { fontSize: 11, color: colors.textMuted, marginTop: 8, fontWeight: 500 },
  topRow: { display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${colors.border}` },
  empty: { padding: 32, textAlign: 'center', color: colors.textMuted, fontSize: 13 },
  viewAll: { fontSize: 13, color: colors.primary, textDecoration: 'none', fontWeight: 600 },
};
