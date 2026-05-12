export const colors = {
  primary: '#4f46e5',
  primaryHover: '#4338ca',
  bg: '#f1f5f9',
  surface: '#ffffff',
  border: '#e2e8f0',
  text: '#0f172a',
  textMuted: '#64748b',
  textDim: '#94a3b8',
  sidebar: '#0f172a',
  sidebarText: '#94a3b8',
  sidebarActive: '#4f46e5',
  success: '#10b981',
  successBg: '#dcfce7',
  successText: '#166534',
  danger: '#ef4444',
  dangerBg: '#fee2e2',
  dangerText: '#991b1b',
  warning: '#f59e0b',
  warningBg: '#fef3c7',
  warningText: '#92400e',
  info: '#3b82f6',
  infoBg: '#dbeafe',
  infoText: '#1e40af',
};

export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(parseFloat(n || 0));

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

export const formatDateTime = (d) =>
  new Date(d).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export const ui = {
  card: { background: colors.surface, borderRadius: 10, padding: 20, border: `1px solid ${colors.border}`, boxShadow: '0 1px 2px rgba(0,0,0,0.04)' },
  btnPrimary: { background: colors.primary, color: '#fff', border: 'none', borderRadius: 8, padding: '10px 18px', cursor: 'pointer', fontWeight: 600, fontSize: 14, transition: 'background 0.15s' },
  btnSecondary: { background: '#fff', color: colors.text, border: `1px solid ${colors.border}`, borderRadius: 8, padding: '10px 18px', cursor: 'pointer', fontWeight: 500, fontSize: 14 },
  btnDanger: { background: '#fff', color: colors.dangerText, border: `1px solid ${colors.dangerBg}`, borderRadius: 8, padding: '10px 18px', cursor: 'pointer', fontWeight: 500, fontSize: 14 },
  btnSm: { background: '#fff', color: colors.text, border: `1px solid ${colors.border}`, borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 500, marginRight: 6 },
  input: { padding: '9px 12px', border: `1px solid ${colors.border}`, borderRadius: 8, fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box', background: '#fff', color: colors.text },
  label: { fontSize: 13, fontWeight: 600, color: colors.text, marginBottom: 4, display: 'block' },
  table: { width: '100%', borderCollapse: 'collapse', background: colors.surface, borderRadius: 10, overflow: 'hidden', border: `1px solid ${colors.border}` },
  th: { background: '#f8fafc', padding: '12px 16px', textAlign: 'left', fontSize: 12, color: colors.textMuted, fontWeight: 600, letterSpacing: 0.3, textTransform: 'uppercase', borderBottom: `1px solid ${colors.border}` },
  td: { padding: '14px 16px', fontSize: 14, color: colors.text, borderBottom: `1px solid ${colors.border}` },
  badge: (variant) => {
    const map = {
      success: { background: colors.successBg, color: colors.successText },
      danger: { background: colors.dangerBg, color: colors.dangerText },
      warning: { background: colors.warningBg, color: colors.warningText },
      info: { background: colors.infoBg, color: colors.infoText },
      neutral: { background: '#f1f5f9', color: colors.textMuted },
    };
    return { ...map[variant], padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600, display: 'inline-block', letterSpacing: 0.2 };
  },
  modal: { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 },
  modalBox: { background: '#fff', borderRadius: 12, padding: 28, width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 50px rgba(0,0,0,0.2)' },
  pageTitle: { fontSize: 26, fontWeight: 700, color: colors.text, margin: 0 },
  pageSubtitle: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
};
