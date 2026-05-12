import { useEffect, useState } from 'react';
import { getSales, getSale, getCustomers, getProducts, createSale } from '../api';
import { colors, ui, formatCurrency, formatDateTime } from '../theme';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [show, setShow] = useState(false);
  const [detail, setDetail] = useState(null);

  const load = () => getSales().then((r) => setSales(r.data));
  useEffect(() => { load(); }, []);

  const openDetail = async (id) => {
    const { data } = await getSale(id);
    setDetail(data);
  };

  const totalRevenue = sales.reduce((s, x) => s + parseFloat(x.total), 0);

  return (
    <div>
      <div style={styles.head}>
        <div>
          <h1 style={ui.pageTitle}>Sales</h1>
          <p style={ui.pageSubtitle}>Create and track sales invoices</p>
        </div>
        <button style={ui.btnPrimary} onClick={() => setShow(true)}>+ New Sale</button>
      </div>

      <div style={styles.statsRow}>
        <div style={ui.card}><div style={styles.stat}>Total Sales</div><div style={styles.statVal}>{sales.length}</div></div>
        <div style={ui.card}><div style={styles.stat}>Total Revenue</div><div style={styles.statVal}>{formatCurrency(totalRevenue)}</div></div>
        <div style={ui.card}><div style={styles.stat}>Avg. Order</div><div style={styles.statVal}>{formatCurrency(sales.length ? totalRevenue / sales.length : 0)}</div></div>
      </div>

      {show && <SaleModal onClose={() => setShow(false)} onSaved={() => { setShow(false); load(); }} />}
      {detail && <SaleDetail sale={detail} onClose={() => setDetail(null)} />}

      <table style={ui.table}>
        <thead>
          <tr>
            <th style={ui.th}>Invoice</th>
            <th style={ui.th}>Customer</th>
            <th style={ui.th}>Date</th>
            <th style={ui.th}>Cashier</th>
            <th style={ui.th}>Status</th>
            <th style={{ ...ui.th, textAlign: 'right' }}>Total</th>
            <th style={{ ...ui.th, textAlign: 'right' }}></th>
          </tr>
        </thead>
        <tbody>
          {sales.length === 0 && <tr><td colSpan={7} style={{ ...ui.td, textAlign: 'center', padding: 40, color: colors.textMuted }}>No sales yet — create your first sale.</td></tr>}
          {sales.map((s) => (
            <tr key={s.id}>
              <td style={{ ...ui.td, fontWeight: 600 }}>{s.invoice_number}</td>
              <td style={ui.td}>{s.customer_name || 'Walk-in customer'}</td>
              <td style={{ ...ui.td, color: colors.textMuted }}>{formatDateTime(s.created_at)}</td>
              <td style={ui.td}>{s.user_name || '—'}</td>
              <td style={ui.td}><span style={ui.badge(s.status === 'completed' ? 'success' : s.status === 'cancelled' ? 'danger' : 'warning')}>{s.status}</span></td>
              <td style={{ ...ui.td, textAlign: 'right', fontWeight: 700 }}>{formatCurrency(s.total)}</td>
              <td style={{ ...ui.td, textAlign: 'right' }}><button style={ui.btnSm} onClick={() => openDetail(s.id)}>View</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SaleModal({ onClose, onSaved }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([]);
  const [taxRate, setTaxRate] = useState('8');
  const [discount, setDiscount] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getCustomers().then((r) => setCustomers(r.data));
    getProducts().then((r) => setProducts(r.data.filter(p => p.quantity > 0)));
  }, []);

  const addItem = () => setItems([...items, { product_id: '', quantity: 1, unit_price: 0 }]);
  const updateItem = (idx, field, value) => {
    const copy = [...items];
    copy[idx][field] = value;
    if (field === 'product_id') {
      const prod = products.find(p => p.id === parseInt(value));
      if (prod) copy[idx].unit_price = parseFloat(prod.unit_price);
    }
    setItems(copy);
  };
  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx));

  const subtotal = items.reduce((s, i) => s + (parseInt(i.quantity) || 0) * (parseFloat(i.unit_price) || 0), 0);
  const tax = subtotal * ((parseFloat(taxRate) || 0) / 100);
  const total = subtotal + tax - (parseFloat(discount) || 0);

  const submit = async (e) => {
    e.preventDefault();
    if (items.length === 0) { setError('Add at least one item'); return; }
    if (items.some(i => !i.product_id)) { setError('Select product for all items'); return; }
    try {
      await createSale({ customer_id: customerId || null, items: items.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity), unit_price: parseFloat(i.unit_price) })), tax_rate: parseFloat(taxRate) || 0, discount: parseFloat(discount) || 0, notes });
      onSaved();
    } catch (err) { setError(err.response?.data?.error || 'Error creating sale'); }
  };

  return (
    <div style={ui.modal}>
      <div style={{ ...ui.modalBox, maxWidth: 760 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>New Sale</h2>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div><label style={ui.label}>Customer</label>
            <select style={ui.input} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Walk-in customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={ui.label}>Items</label>
              <button type="button" style={ui.btnSm} onClick={addItem}>+ Add Item</button>
            </div>
            <div style={{ border: `1px solid ${colors.border}`, borderRadius: 8, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc' }}>
                    <th style={{ ...ui.th, padding: '8px 12px' }}>Product</th>
                    <th style={{ ...ui.th, padding: '8px 12px', width: 80 }}>Qty</th>
                    <th style={{ ...ui.th, padding: '8px 12px', width: 110 }}>Price</th>
                    <th style={{ ...ui.th, padding: '8px 12px', width: 110, textAlign: 'right' }}>Total</th>
                    <th style={{ ...ui.th, width: 40 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 && <tr><td colSpan={5} style={{ padding: 20, textAlign: 'center', color: colors.textMuted, fontSize: 13 }}>No items added</td></tr>}
                  {items.map((it, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: 8 }}>
                        <select style={{ ...ui.input, padding: '6px 8px' }} value={it.product_id} onChange={(e) => updateItem(idx, 'product_id', e.target.value)}>
                          <option value="">— Select —</option>
                          {products.map((p) => <option key={p.id} value={p.id}>{p.name} (stock: {p.quantity})</option>)}
                        </select>
                      </td>
                      <td style={{ padding: 8 }}><input type="number" min="1" placeholder="1" style={{ ...ui.input, padding: '6px 8px' }} value={it.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} /></td>
                      <td style={{ padding: 8 }}><input type="number" min="0" step="0.01" placeholder="0.00" style={{ ...ui.input, padding: '6px 8px' }} value={it.unit_price} onChange={(e) => updateItem(idx, 'unit_price', e.target.value)} /></td>
                      <td style={{ padding: 8, textAlign: 'right', fontWeight: 600 }}>{formatCurrency((it.quantity || 0) * (it.unit_price || 0))}</td>
                      <td style={{ padding: 8 }}><button type="button" onClick={() => removeItem(idx)} style={{ background: 'transparent', border: 'none', color: colors.dangerText, cursor: 'pointer', fontSize: 16 }}>×</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><label style={ui.label}>Tax Rate (%)</label><input style={ui.input} type="number" min="0" step="0.01" placeholder="0" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} /></div>
            <div><label style={ui.label}>Discount ($)</label><input style={ui.input} type="number" min="0" step="0.01" placeholder="0.00" value={discount} onChange={(e) => setDiscount(e.target.value)} /></div>
          </div>

          <div><label style={ui.label}>Notes</label><textarea style={{ ...ui.input, minHeight: 50 }} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>

          <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8 }}>
            <div style={styles.totalRow}><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            <div style={styles.totalRow}><span>Tax ({taxRate}%)</span><span>{formatCurrency(tax)}</span></div>
            <div style={styles.totalRow}><span>Discount</span><span>−{formatCurrency(discount)}</span></div>
            <div style={{ ...styles.totalRow, fontSize: 18, fontWeight: 700, paddingTop: 8, borderTop: `1px solid ${colors.border}`, marginTop: 8 }}><span>Total</span><span>{formatCurrency(total)}</span></div>
          </div>

          {error && <div style={{ background: colors.dangerBg, color: colors.dangerText, padding: 10, borderRadius: 6, fontSize: 13 }}>{error}</div>}

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" style={ui.btnSecondary} onClick={onClose}>Cancel</button>
            <button type="submit" style={ui.btnPrimary}>Complete Sale</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SaleDetail({ sale, onClose }) {
  return (
    <div style={ui.modal}>
      <div style={{ ...ui.modalBox, maxWidth: 600 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Invoice {sale.invoice_number}</h2>
            <div style={{ fontSize: 13, color: colors.textMuted, marginTop: 4 }}>{formatDateTime(sale.created_at)}</div>
          </div>
          <span style={ui.badge(sale.status === 'completed' ? 'success' : 'warning')}>{sale.status}</span>
        </div>

        <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Bill To</div>
          <div style={{ fontWeight: 600 }}>{sale.customer_name || 'Walk-in customer'}</div>
          {sale.customer_email && <div style={{ fontSize: 13, color: colors.textMuted }}>{sale.customer_email}</div>}
          {sale.customer_address && <div style={{ fontSize: 13, color: colors.textMuted }}>{sale.customer_address}</div>}
        </div>

        <table style={{ ...ui.table, marginBottom: 16 }}>
          <thead><tr><th style={ui.th}>Item</th><th style={ui.th}>Qty</th><th style={{ ...ui.th, textAlign: 'right' }}>Price</th><th style={{ ...ui.th, textAlign: 'right' }}>Total</th></tr></thead>
          <tbody>
            {sale.items.map((it) => (
              <tr key={it.id}>
                <td style={ui.td}><div style={{ fontWeight: 600 }}>{it.product_name}</div><div style={{ fontSize: 11, color: colors.textMuted }}>{it.product_sku}</div></td>
                <td style={ui.td}>{it.quantity}</td>
                <td style={{ ...ui.td, textAlign: 'right' }}>{formatCurrency(it.unit_price)}</td>
                <td style={{ ...ui.td, textAlign: 'right', fontWeight: 600 }}>{formatCurrency(it.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8 }}>
          <div style={styles.totalRow}><span>Subtotal</span><span>{formatCurrency(sale.subtotal)}</span></div>
          <div style={styles.totalRow}><span>Tax</span><span>{formatCurrency(sale.tax)}</span></div>
          <div style={styles.totalRow}><span>Discount</span><span>−{formatCurrency(sale.discount)}</span></div>
          <div style={{ ...styles.totalRow, fontSize: 18, fontWeight: 700, paddingTop: 8, borderTop: `1px solid ${colors.border}`, marginTop: 8 }}><span>Total</span><span>{formatCurrency(sale.total)}</span></div>
        </div>

        {sale.notes && <div style={{ marginTop: 14, fontSize: 13, color: colors.textMuted }}><strong>Notes:</strong> {sale.notes}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <button style={ui.btnPrimary} onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 },
  stat: { fontSize: 12, color: colors.textMuted, fontWeight: 500 },
  statVal: { fontSize: 22, fontWeight: 700, marginTop: 4 },
  totalRow: { display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 14 },
};
