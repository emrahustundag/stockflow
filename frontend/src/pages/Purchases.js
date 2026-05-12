import { useEffect, useState } from 'react';
import { getPurchases, getPurchase, getSuppliers, getProducts, createPurchase } from '../api';
import { colors, ui, formatCurrency, formatDateTime } from '../theme';

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [show, setShow] = useState(false);
  const [detail, setDetail] = useState(null);

  const load = () => getPurchases().then((r) => setPurchases(r.data));
  useEffect(() => { load(); }, []);

  const openDetail = async (id) => { const { data } = await getPurchase(id); setDetail(data); };
  const totalSpent = purchases.reduce((s, p) => s + parseFloat(p.total), 0);

  return (
    <div>
      <div style={styles.head}>
        <div>
          <h1 style={ui.pageTitle}>Purchase Orders</h1>
          <p style={ui.pageSubtitle}>Manage incoming inventory from suppliers</p>
        </div>
        <button style={ui.btnPrimary} onClick={() => setShow(true)}>+ New Purchase</button>
      </div>

      <div style={styles.statsRow}>
        <div style={ui.card}><div style={styles.stat}>Total Orders</div><div style={styles.statVal}>{purchases.length}</div></div>
        <div style={ui.card}><div style={styles.stat}>Total Spent</div><div style={styles.statVal}>{formatCurrency(totalSpent)}</div></div>
        <div style={ui.card}><div style={styles.stat}>Avg. Order</div><div style={styles.statVal}>{formatCurrency(purchases.length ? totalSpent / purchases.length : 0)}</div></div>
      </div>

      {show && <PurchaseModal onClose={() => setShow(false)} onSaved={() => { setShow(false); load(); }} />}
      {detail && <PurchaseDetail purchase={detail} onClose={() => setDetail(null)} />}

      <table style={ui.table}>
        <thead>
          <tr>
            <th style={ui.th}>Reference</th>
            <th style={ui.th}>Supplier</th>
            <th style={ui.th}>Date</th>
            <th style={ui.th}>Created By</th>
            <th style={ui.th}>Status</th>
            <th style={{ ...ui.th, textAlign: 'right' }}>Total</th>
            <th style={ui.th}></th>
          </tr>
        </thead>
        <tbody>
          {purchases.length === 0 && <tr><td colSpan={7} style={{ ...ui.td, textAlign: 'center', padding: 40, color: colors.textMuted }}>No purchase orders yet</td></tr>}
          {purchases.map((p) => (
            <tr key={p.id}>
              <td style={{ ...ui.td, fontWeight: 600 }}>{p.reference_number}</td>
              <td style={ui.td}>{p.supplier_name || '—'}</td>
              <td style={{ ...ui.td, color: colors.textMuted }}>{formatDateTime(p.created_at)}</td>
              <td style={ui.td}>{p.user_name || '—'}</td>
              <td style={ui.td}><span style={ui.badge(p.status === 'received' ? 'success' : p.status === 'cancelled' ? 'danger' : 'warning')}>{p.status}</span></td>
              <td style={{ ...ui.td, textAlign: 'right', fontWeight: 700 }}>{formatCurrency(p.total)}</td>
              <td style={{ ...ui.td, textAlign: 'right' }}><button style={ui.btnSm} onClick={() => openDetail(p.id)}>View</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PurchaseModal({ onClose, onSaved }) {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [supplierId, setSupplierId] = useState('');
  const [items, setItems] = useState([]);
  const [taxRate, setTaxRate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getSuppliers().then((r) => setSuppliers(r.data));
    getProducts().then((r) => setProducts(r.data));
  }, []);

  const addItem = () => setItems([...items, { product_id: '', quantity: 1, unit_cost: 0 }]);
  const updateItem = (idx, field, value) => {
    const copy = [...items]; copy[idx][field] = value;
    if (field === 'product_id') {
      const prod = products.find(p => p.id === parseInt(value));
      if (prod) copy[idx].unit_cost = parseFloat(prod.cost_price);
    }
    setItems(copy);
  };
  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx));

  const subtotal = items.reduce((s, i) => s + (parseInt(i.quantity) || 0) * (parseFloat(i.unit_cost) || 0), 0);
  const tax = subtotal * ((parseFloat(taxRate) || 0) / 100);
  const total = subtotal + tax;

  const submit = async (e) => {
    e.preventDefault();
    if (items.length === 0) { setError('Add at least one item'); return; }
    if (items.some(i => !i.product_id)) { setError('Select product for all items'); return; }
    try {
      await createPurchase({ supplier_id: supplierId || null, items: items.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity), unit_cost: parseFloat(i.unit_cost) })), tax_rate: parseFloat(taxRate) || 0, notes });
      onSaved();
    } catch (err) { setError(err.response?.data?.error || 'Error'); }
  };

  return (
    <div style={ui.modal}>
      <div style={{ ...ui.modalBox, maxWidth: 760 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>New Purchase Order</h2>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div><label style={ui.label}>Supplier</label>
            <select style={ui.input} value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              <option value="">— Select supplier —</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={ui.label}>Items</label>
              <button type="button" style={ui.btnSm} onClick={addItem}>+ Add Item</button>
            </div>
            <div style={{ border: `1px solid ${colors.border}`, borderRadius: 8, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ background: '#f8fafc' }}>
                  <th style={{ ...ui.th, padding: '8px 12px' }}>Product</th>
                  <th style={{ ...ui.th, padding: '8px 12px', width: 80 }}>Qty</th>
                  <th style={{ ...ui.th, padding: '8px 12px', width: 110 }}>Unit Cost</th>
                  <th style={{ ...ui.th, padding: '8px 12px', width: 110, textAlign: 'right' }}>Total</th>
                  <th style={{ ...ui.th, width: 40 }}></th>
                </tr></thead>
                <tbody>
                  {items.length === 0 && <tr><td colSpan={5} style={{ padding: 20, textAlign: 'center', color: colors.textMuted, fontSize: 13 }}>No items added</td></tr>}
                  {items.map((it, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: 8 }}>
                        <select style={{ ...ui.input, padding: '6px 8px' }} value={it.product_id} onChange={(e) => updateItem(idx, 'product_id', e.target.value)}>
                          <option value="">— Select —</option>
                          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </td>
                      <td style={{ padding: 8 }}><input type="number" min="1" placeholder="1" style={{ ...ui.input, padding: '6px 8px' }} value={it.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} /></td>
                      <td style={{ padding: 8 }}><input type="number" min="0" step="0.01" placeholder="0.00" style={{ ...ui.input, padding: '6px 8px' }} value={it.unit_cost} onChange={(e) => updateItem(idx, 'unit_cost', e.target.value)} /></td>
                      <td style={{ padding: 8, textAlign: 'right', fontWeight: 600 }}>{formatCurrency((it.quantity || 0) * (it.unit_cost || 0))}</td>
                      <td style={{ padding: 8 }}><button type="button" onClick={() => removeItem(idx)} style={{ background: 'transparent', border: 'none', color: colors.dangerText, cursor: 'pointer', fontSize: 16 }}>×</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div><label style={ui.label}>Tax Rate (%)</label><input style={ui.input} type="number" min="0" step="0.01" placeholder="0" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} /></div>
          <div><label style={ui.label}>Notes</label><textarea style={{ ...ui.input, minHeight: 50 }} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>

          <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8 }}>
            <div style={styles.totalRow}><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            <div style={styles.totalRow}><span>Tax</span><span>{formatCurrency(tax)}</span></div>
            <div style={{ ...styles.totalRow, fontSize: 18, fontWeight: 700, paddingTop: 8, borderTop: `1px solid ${colors.border}`, marginTop: 8 }}><span>Total</span><span>{formatCurrency(total)}</span></div>
          </div>

          {error && <div style={{ background: colors.dangerBg, color: colors.dangerText, padding: 10, borderRadius: 6, fontSize: 13 }}>{error}</div>}

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" style={ui.btnSecondary} onClick={onClose}>Cancel</button>
            <button type="submit" style={ui.btnPrimary}>Receive Order</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PurchaseDetail({ purchase, onClose }) {
  return (
    <div style={ui.modal}>
      <div style={{ ...ui.modalBox, maxWidth: 600 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>{purchase.reference_number}</h2>
            <div style={{ fontSize: 13, color: colors.textMuted, marginTop: 4 }}>{formatDateTime(purchase.created_at)}</div>
          </div>
          <span style={ui.badge('success')}>{purchase.status}</span>
        </div>

        <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Supplier</div>
          <div style={{ fontWeight: 600 }}>{purchase.supplier_name || '—'}</div>
          {purchase.supplier_email && <div style={{ fontSize: 13, color: colors.textMuted }}>{purchase.supplier_email}</div>}
        </div>

        <table style={{ ...ui.table, marginBottom: 16 }}>
          <thead><tr><th style={ui.th}>Item</th><th style={ui.th}>Qty</th><th style={{ ...ui.th, textAlign: 'right' }}>Cost</th><th style={{ ...ui.th, textAlign: 'right' }}>Total</th></tr></thead>
          <tbody>
            {purchase.items.map((it) => (
              <tr key={it.id}>
                <td style={ui.td}><div style={{ fontWeight: 600 }}>{it.product_name}</div><div style={{ fontSize: 11, color: colors.textMuted }}>{it.product_sku}</div></td>
                <td style={ui.td}>{it.quantity}</td>
                <td style={{ ...ui.td, textAlign: 'right' }}>{formatCurrency(it.unit_cost)}</td>
                <td style={{ ...ui.td, textAlign: 'right', fontWeight: 600 }}>{formatCurrency(it.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8 }}>
          <div style={styles.totalRow}><span>Subtotal</span><span>{formatCurrency(purchase.subtotal)}</span></div>
          <div style={styles.totalRow}><span>Tax</span><span>{formatCurrency(purchase.tax)}</span></div>
          <div style={{ ...styles.totalRow, fontSize: 18, fontWeight: 700, paddingTop: 8, borderTop: `1px solid ${colors.border}`, marginTop: 8 }}><span>Total</span><span>{formatCurrency(purchase.total)}</span></div>
        </div>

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
