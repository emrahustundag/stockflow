import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { colors } from '../theme';

const sections = [
  {
    title: 'Overview',
    links: [{ to: '/', label: 'Dashboard', icon: '📊' }],
  },
  {
    title: 'Inventory',
    links: [
      { to: '/products', label: 'Products', icon: '📦' },
      { to: '/categories', label: 'Categories', icon: '🏷️' },
      { to: '/movements', label: 'Stock Movements', icon: '🔄' },
    ],
  },
  {
    title: 'Operations',
    links: [
      { to: '/sales', label: 'Sales', icon: '💰' },
      { to: '/purchases', label: 'Purchase Orders', icon: '🛒' },
    ],
  },
  {
    title: 'Contacts',
    links: [
      { to: '/customers', label: 'Customers', icon: '👥' },
      { to: '/suppliers', label: 'Suppliers', icon: '🏢' },
    ],
  },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={styles.wrap}>
      <aside style={styles.aside}>
        <div style={styles.brand}>
          <div style={styles.logo}>📦</div>
          <div>
            <div style={styles.brandName}>StockFlow</div>
            <div style={styles.brandTag}>Inventory Platform</div>
          </div>
        </div>

        <nav style={styles.nav}>
          {sections.map((sec) => (
            <div key={sec.title} style={styles.section}>
              <div style={styles.sectionTitle}>{sec.title}</div>
              {sec.links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  style={({ isActive }) => ({ ...styles.link, ...(isActive ? styles.linkActive : {}) })}
                >
                  <span style={styles.icon}>{l.icon}</span>
                  {l.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div style={styles.userBox}>
          <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={styles.userName}>{user?.name}</div>
            <div style={styles.userRole}>{user?.role}</div>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn} title="Sign out">↪</button>
        </div>
      </aside>

      <main style={styles.main}>
        <div style={styles.content}>{children}</div>
      </main>
    </div>
  );
}

const styles = {
  wrap: { display: 'flex', minHeight: '100vh', background: colors.bg },
  aside: { width: 260, background: colors.sidebar, color: '#fff', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh' },
  brand: { display: 'flex', alignItems: 'center', gap: 12, padding: '24px 22px', borderBottom: '1px solid rgba(255,255,255,0.08)' },
  logo: { fontSize: 22, background: 'rgba(79,70,229,0.2)', width: 38, height: 38, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 16, fontWeight: 700, color: '#fff' },
  brandTag: { fontSize: 11, color: '#94a3b8' },
  nav: { flex: 1, overflowY: 'auto', padding: '20px 0' },
  section: { marginBottom: 8 },
  sectionTitle: { fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.8, padding: '8px 22px 8px' },
  link: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', color: '#cbd5e1', textDecoration: 'none', fontSize: 14, fontWeight: 500, borderLeft: '3px solid transparent', transition: 'all 0.15s' },
  linkActive: { color: '#fff', background: 'rgba(79,70,229,0.15)', borderLeft: `3px solid ${colors.primary}` },
  icon: { fontSize: 16 },
  userBox: { display: 'flex', alignItems: 'center', gap: 10, padding: 16, borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.2)' },
  avatar: { width: 38, height: 38, borderRadius: '50%', background: colors.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff', fontSize: 15 },
  userName: { fontSize: 13, fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  userRole: { fontSize: 11, color: '#94a3b8', textTransform: 'capitalize' },
  logoutBtn: { background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 18, padding: 6 },
  main: { flex: 1, overflow: 'auto' },
  content: { padding: '32px 40px', maxWidth: 1400, margin: '0 auto' },
};
