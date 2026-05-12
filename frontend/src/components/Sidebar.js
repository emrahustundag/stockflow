import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: '📊 Dashboard' },
  { to: '/products', label: '📦 Products' },
  { to: '/categories', label: '🏷️ Categories' },
  { to: '/movements', label: '🔄 Movements' },
];

export default function Sidebar() {
  return (
    <aside style={styles.aside}>
      <div style={styles.logo}>📦 StockManager</div>
      <nav>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            style={({ isActive }) => ({ ...styles.link, ...(isActive ? styles.active : {}) })}
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

const styles = {
  aside: {
    width: 220,
    minHeight: '100vh',
    background: '#1e293b',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 0',
  },
  logo: {
    fontSize: 18,
    fontWeight: 'bold',
    padding: '0 24px 24px',
    borderBottom: '1px solid #334155',
    marginBottom: 12,
  },
  link: {
    display: 'block',
    padding: '12px 24px',
    color: '#94a3b8',
    textDecoration: 'none',
    fontSize: 15,
    borderLeft: '3px solid transparent',
  },
  active: {
    color: '#fff',
    background: '#334155',
    borderLeft: '3px solid #3b82f6',
  },
};
