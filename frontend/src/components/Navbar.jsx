import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="app-navbar">
      <div className="app-navbar-inner">
        <span className="app-navbar-brand">Reto C</span>
        <ul className="app-navbar-links">
          <li>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                'app-nav-link' + (isActive ? ' app-nav-link-active' : '')
              }
            >
              📊 Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/solicitudes"
              className={({ isActive }) =>
                'app-nav-link' + (isActive ? ' app-nav-link-active' : '')
              }
            >
              📋 Bandeja de Solicitudes
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
}
