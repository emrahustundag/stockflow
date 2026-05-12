import { useEffect, useState } from 'react';
import { colors, ui, formatDate } from '../theme';

const empty = { name: '', contact_name: '', email: '', phone: '', address: '', tax_id: '', notes: '' };

export default function ContactPage({ title, subtitle, api, entityName }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);

  const load = () => api.list().then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (editing) await api.update(editing, form); else await api.create(form);
    setShow(false); setEditing(null); setForm(empty); load();
  };

  const edit = (i) => { setForm({ ...empty, ...i }); setEditing(i.id); setShow(true); };
  const remove = async (id) => { if (window.confirm(`Delete this ${entityName}?`)) { await api.remove(id); load(); } };

  const filtered = items.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    (i.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (i.contact_name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={styles.head}>
        <div>
          <h1 style={ui.pageTitle}>{title}</h1>
          <p style={ui.pageSubtitle}>{subtitle}</p>
        </div>
        <button style={ui.btnPrimary} onClick={() => { setForm(empty); setEditing(null); setShow(true); }}>
          + New {entityName}
        </button>
      </div>

      <input style={{ ...ui.input, marginBottom: 16, maxWidth: 360 }} placeholder={`Search ${entityName}s...`} value={search} onChange={(e) => setSearch(e.target.value)} />

      {show && (
        <div style={ui.modal}>
          <div style={ui.modalBox}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>{editing ? `Edit ${entityName}` : `New ${entityName}`}</h2>
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label style={ui.label}>Company Name *</label><input style={ui.input} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label style={ui.label}>Contact Person</label><input style={ui.input} value={form.contact_name || ''} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} /></div>
                <div><label style={ui.label}>Tax ID</label><input style={ui.input} value={form.tax_id || ''} onChange={(e) => setForm({ ...form, tax_id: e.target.value })} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label style={ui.label}>Email</label><input style={ui.input} type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div><label style={ui.label}>Phone</label><input style={ui.input} value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <div><label style={ui.label}>Address</label><textarea style={{ ...ui.input, minHeight: 60 }} value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
              <div><label style={ui.label}>Notes</label><textarea style={{ ...ui.input, minHeight: 50 }} value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                <button type="button" style={ui.btnSecondary} onClick={() => setShow(false)}>Cancel</button>
                <button type="submit" style={ui.btnPrimary}>{editing ? 'Update' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <table style={ui.table}>
        <thead>
          <tr>
            <th style={ui.th}>Company</th>
            <th style={ui.th}>Contact</th>
            <th style={ui.th}>Email</th>
            <th style={ui.th}>Phone</th>
            <th style={ui.th}>Tax ID</th>
            <th style={ui.th}>Added</th>
            <th style={{ ...ui.th, textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 && (
            <tr><td colSpan={7} style={{ ...ui.td, textAlign: 'center', color: colors.textMuted, padding: 40 }}>No {entityName}s found</td></tr>
          )}
          {filtered.map((i) => (
            <tr key={i.id}>
              <td style={ui.td}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={styles.avatar}>{i.name[0].toUpperCase()}</div>
                  <strong>{i.name}</strong>
                </div>
              </td>
              <td style={ui.td}>{i.contact_name || '—'}</td>
              <td style={ui.td}>{i.email || '—'}</td>
              <td style={ui.td}>{i.phone || '—'}</td>
              <td style={ui.td}>{i.tax_id || '—'}</td>
              <td style={{ ...ui.td, color: colors.textMuted }}>{formatDate(i.created_at)}</td>
              <td style={{ ...ui.td, textAlign: 'right' }}>
                <button style={ui.btnSm} onClick={() => edit(i)}>Edit</button>
                <button style={{ ...ui.btnSm, color: colors.dangerText }} onClick={() => remove(i.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  avatar: { width: 32, height: 32, borderRadius: '50%', background: colors.primary + '20', color: colors.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 },
};
