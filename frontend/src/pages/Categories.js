import { useEffect, useState } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api';
import { colors, ui, formatDate } from '../theme';

const empty = { name: '', description: '' };

export default function Categories() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);

  const load = () => getCategories().then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (editing) await updateCategory(editing, form); else await createCategory(form);
    setShow(false); setEditing(null); setForm(empty); load();
  };
  const edit = (c) => { setForm({ name: c.name, description: c.description || '' }); setEditing(c.id); setShow(true); };
  const remove = async (id) => { if (window.confirm('Delete this category?')) { await deleteCategory(id); load(); } };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={ui.pageTitle}>Categories</h1>
          <p style={ui.pageSubtitle}>Organize your products by category</p>
        </div>
        <button style={ui.btnPrimary} onClick={() => { setForm(empty); setEditing(null); setShow(true); }}>+ Add Category</button>
      </div>

      {show && (
        <div style={ui.modal}>
          <div style={{ ...ui.modalBox, maxWidth: 440 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>{editing ? 'Edit Category' : 'New Category'}</h2>
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label style={ui.label}>Name *</label><input style={ui.input} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><label style={ui.label}>Description</label><textarea style={{ ...ui.input, minHeight: 70 }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" style={ui.btnSecondary} onClick={() => setShow(false)}>Cancel</button>
                <button type="submit" style={ui.btnPrimary}>{editing ? 'Update' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {items.map((c) => (
          <div key={c.id} style={ui.card}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{c.name}</div>
            <div style={{ fontSize: 13, color: colors.textMuted, marginBottom: 16, minHeight: 38 }}>{c.description || 'No description'}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `1px solid ${colors.border}`, paddingTop: 12 }}>
              <span style={{ fontSize: 11, color: colors.textMuted }}>Added {formatDate(c.created_at)}</span>
              <div>
                <button style={ui.btnSm} onClick={() => edit(c)}>Edit</button>
                <button style={{ ...ui.btnSm, color: colors.dangerText }} onClick={() => remove(c.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
