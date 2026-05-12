import { useEffect, useState } from 'react';
import { getProducts, getCategories, getSuppliers, createProduct, updateProduct, deleteProduct } from '../api';
import { colors, ui, formatCurrency } from '../theme';

const empty = { name: '', sku: '', barcode: '', category_id: '', supplier_id: '', quantity: '', min_quantity: '', cost_price: '', unit_price: '', unit: 'pcs', description: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');

  const load = () => {
    getProducts().then((r) => setProducts(r.data));
    getCategories().then((r) => setCategories(r.data));
    getSuppliers().then((r) => setSuppliers(r.data));
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      quantity: parseInt(form.quantity) || 0,
      min_quantity: parseInt(form.min_quantity) || 0,
      cost_price: parseFloat(form.cost_price) || 0,
      unit_price: parseFloat(form.unit_price) || 0,
    };
    try {
      if (editing) await updateProduct(editing, payload); else await createProduct(payload);
      setShow(false); setEditing(null); setForm(empty); load();
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };

  const edit = (p) => { setForm({ ...empty, ...p, category_id: p.category_id || '', supplier_id: p.supplier_id || '' }); setEditing(p.id); setShow(true); };
  const remove = async (id) => { if (window.confirm('Delete this product?')) { await deleteProduct(id); load(); } };

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch = p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q) || (p.barcode || '').toLowerCase().includes(q);
    const matchCat = !filterCat || p.category_id === parseInt(filterCat);
    return matchSearch && matchCat;
  });

  const stats = {
    total: products.length,
    lowStock: products.filter(p => p.quantity <= p.min_quantity).length,
    value: products.reduce((s, p) => s + p.quantity * parseFloat(p.cost_price), 0),
  };

  return (
    <div>
      <div style={styles.head}>
        <div>
          <h1 style={ui.pageTitle}>Products</h1>
          <p style={ui.pageSubtitle}>Manage your product catalog and inventory</p>
        </div>
        <button style={ui.btnPrimary} onClick={() => { setForm(empty); setEditing(null); setShow(true); }}>+ Add Product</button>
      </div>

      <div style={styles.statsRow}>
        <div style={ui.card}><div style={styles.stat}>Total Products</div><div style={styles.statVal}>{stats.total}</div></div>
        <div style={ui.card}><div style={styles.stat}>Low Stock</div><div style={{ ...styles.statVal, color: colors.warning }}>{stats.lowStock}</div></div>
        <div style={ui.card}><div style={styles.stat}>Inventory Value</div><div style={styles.statVal}>{formatCurrency(stats.value)}</div></div>
      </div>

      <div style={styles.filters}>
        <input style={{ ...ui.input, maxWidth: 360 }} placeholder="Search by name, SKU, or barcode..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select style={{ ...ui.input, maxWidth: 220 }} value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {show && <ProductModal form={form} setForm={setForm} editing={editing} onClose={() => setShow(false)} onSubmit={submit} categories={categories} suppliers={suppliers} />}

      <table style={ui.table}>
        <thead>
          <tr>
            <th style={ui.th}>Product</th>
            <th style={ui.th}>SKU</th>
            <th style={ui.th}>Category</th>
            <th style={ui.th}>Supplier</th>
            <th style={{ ...ui.th, textAlign: 'right' }}>Stock</th>
            <th style={{ ...ui.th, textAlign: 'right' }}>Cost</th>
            <th style={{ ...ui.th, textAlign: 'right' }}>Price</th>
            <th style={ui.th}>Status</th>
            <th style={{ ...ui.th, textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 && (
            <tr><td colSpan={9} style={{ ...ui.td, textAlign: 'center', color: colors.textMuted, padding: 40 }}>No products found</td></tr>
          )}
          {filtered.map((p) => {
            const low = p.quantity <= p.min_quantity;
            const out = p.quantity === 0;
            return (
              <tr key={p.id}>
                <td style={ui.td}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: colors.textMuted }}>{p.barcode || '—'}</div>
                </td>
                <td style={{ ...ui.td, fontFamily: 'monospace', fontSize: 12 }}>{p.sku || '—'}</td>
                <td style={ui.td}>{p.category_name || '—'}</td>
                <td style={ui.td}>{p.supplier_name || '—'}</td>
                <td style={{ ...ui.td, textAlign: 'right', fontWeight: 600 }}>{p.quantity} <span style={{ fontSize: 11, color: colors.textMuted, fontWeight: 400 }}>{p.unit}</span></td>
                <td style={{ ...ui.td, textAlign: 'right', color: colors.textMuted }}>{formatCurrency(p.cost_price)}</td>
                <td style={{ ...ui.td, textAlign: 'right', fontWeight: 600 }}>{formatCurrency(p.unit_price)}</td>
                <td style={ui.td}>
                  {out ? <span style={ui.badge('danger')}>Out of stock</span>
                    : low ? <span style={ui.badge('warning')}>Low stock</span>
                    : <span style={ui.badge('success')}>In stock</span>}
                </td>
                <td style={{ ...ui.td, textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <button style={ui.btnSm} onClick={() => edit(p)}>Edit</button>
                  <button style={{ ...ui.btnSm, color: colors.dangerText }} onClick={() => remove(p.id)}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ProductModal({ form, setForm, editing, onClose, onSubmit, categories, suppliers }) {
  return (
    <div style={ui.modal}>
      <div style={ui.modalBox}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>{editing ? 'Edit Product' : 'New Product'}</h2>
        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div><label style={ui.label}>Product Name *</label><input style={ui.input} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><label style={ui.label}>SKU</label><input style={ui.input} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div>
            <div><label style={ui.label}>Barcode</label><input style={ui.input} value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><label style={ui.label}>Category</label>
              <select style={ui.input} value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                <option value="">— None —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label style={ui.label}>Supplier</label>
              <select style={ui.input} value={form.supplier_id} onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}>
                <option value="">— None —</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div><label style={ui.label}>Quantity</label><input style={ui.input} type="number" min="0" placeholder="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></div>
            <div><label style={ui.label}>Min. Stock</label><input style={ui.input} type="number" min="0" placeholder="5" value={form.min_quantity} onChange={(e) => setForm({ ...form, min_quantity: e.target.value })} /></div>
            <div><label style={ui.label}>Unit</label><input style={ui.input} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><label style={ui.label}>Cost Price ($)</label><input style={ui.input} type="number" min="0" step="0.01" placeholder="0.00" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: e.target.value })} /></div>
            <div><label style={ui.label}>Sale Price ($)</label><input style={ui.input} type="number" min="0" step="0.01" placeholder="0.00" value={form.unit_price} onChange={(e) => setForm({ ...form, unit_price: e.target.value })} /></div>
          </div>
          <div><label style={ui.label}>Description</label><textarea style={{ ...ui.input, minHeight: 60 }} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" style={ui.btnSecondary} onClick={onClose}>Cancel</button>
            <button type="submit" style={ui.btnPrimary}>{editing ? 'Update' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 },
  stat: { fontSize: 12, color: colors.textMuted, fontWeight: 500 },
  statVal: { fontSize: 22, fontWeight: 700, marginTop: 4 },
  filters: { display: 'flex', gap: 12, marginBottom: 16 },
};
