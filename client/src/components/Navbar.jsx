import { Link, NavLink } from 'react-router-dom';
import { useFavorites } from '../favorites.jsx';

export default function Navbar() {
  const { ids } = useFavorites();
  return (
    <header className="site-header">
      <Link to="/" className="brand">
        Realm of Shadows
      </Link>
      <nav aria-label="Main">
        <NavLink to="/gallery">Gallery</NavLink>
        <NavLink to="/kept">Kept{ids.length > 0 && <span className="count">{ids.length}</span>}</NavLink>
        <NavLink to="/admin" className="admin-link">
          Admin
        </NavLink>
      </nav>
    </header>
  );
}
