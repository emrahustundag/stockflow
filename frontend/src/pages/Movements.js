import { useEffect, useState } from 'react';
import { getMovements, getProducts } from '../api';
import { colors, ui, formatDateTime } from '../theme';

export default function Movements() {
  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('');

  useEffect(() => { getProducts().then((r) => setProducts(r.data)); }, []);
  useEffect(() => {
    const params = filter ? { product_id: filter, limit: 200 } : { limit: 200 };
    getMovements(params).then((r) => setMovements(r.data));
  }, [filter]);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={ui.pageTitle}>Stock Movements</h1>
        <p style={ui.pageSubtitle}>Audit trail of all inventory changes</p>
      </div>

      <div style={{ marginBottom: 16 }}>
        <select style={{ ...ui.input, maxWidth: 320 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Products</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <table style={ui.table}>
        <thead>
          <tr>
            <th style={ui.th}>Date</th>
            <th style={ui.th}>Product</th>
            <th style={ui.th}>Type</th>
            <th style={{ ...ui.th, textAlign: 'right' }}>Quantity</th>
            <th style={ui.th}>Reference</th>
            <th style={ui.th}>Note</th>
          </tr>
        </thead>
        <tbody>
          {movements.length === 0 && <tr><td colSpan={6} style={{ ...ui.td, textAlign: 'center', padding: 40, color: colors.textMuted }}>No movements found</td></tr>}
          {movements.map((m) => (
            <tr key={m.id}>
              <td style={{ ...ui.td, color: colors.textMuted }}>{formatDateTime(m.created_at)}</td>
              <td style={{ ...ui.td, fontWeight: 600 }}>{m.product_name}</td>
              <td style={ui.td}><span style={ui.badge(m.type === 'in' ? 'success' : 'danger')}>{m.type === 'in' ? '▲ Stock In' : '▼ Stock Out'}</span></td>
              <td style={{ ...ui.td, textAlign: 'right', fontWeight: 600 }}>{m.type === 'in' ? '+' : '−'}{m.quantity}</td>
              <td style={ui.td}>{m.reference_type ? <span style={{ fontSize: 12, color: colors.textMuted }}>{m.reference_type} #{m.reference_id}</span> : '—'}</td>
              <td style={{ ...ui.td, color: colors.textMuted, fontSize: 13 }}>{m.note || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
