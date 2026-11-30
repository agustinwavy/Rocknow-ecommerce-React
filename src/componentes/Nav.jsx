import { Link } from 'react-router-dom';
import { useCarrito } from '../context/CarritoContext';
import { useAuth } from '../context/AuthContext';

const ADMIN_EMAIL = 'entrandopagina@gmail.com'; 

function Nav() {
  const { cantidadTotal } = useCarrito();
  const { usuario } = useAuth();

  const esAdmin = usuario?.email === ADMIN_EMAIL;

  return (
    <nav className="nav-bar">
      <ul className="nav-list">
        <li><Link to="/" className="nav-link">Inicio</Link></li>
        <li><Link to="/productos" className="nav-link">Productos</Link></li>
        <li><Link to="/carrito" className="nav-link">Carrito ({cantidadTotal})</Link></li>
        {esAdmin && <li><Link to="/admin" className="nav-link">Admin</Link></li>}
        <li><Link to="/login" className="nav-link">{usuario ? 'Mi Cuenta' : 'Login'}</Link></li>
      </ul>
    </nav>
  );
}

export default Nav;