import { useState } from 'react';
import { useCarrito } from '../context/CarritoContext';
import './Item.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Item({ producto }) {
  const { agregarAlCarrito } = useCarrito();
  const {usuario} = useAuth();
  const navigate = useNavigate();
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  if (!producto) return null;

  const { nombre, precio, stock, imagen, oferta } = producto;

  const esUrlWeb = imagen && (imagen.startsWith('http://') || imagen.startsWith('https://'));
  const imagenUrl = imagen
    ? (esUrlWeb ? imagen : new URL(`../assets/${imagen}`, import.meta.url).href)
    : '';

  const sumar = () => {
    if (cantidad < stock) setCantidad(cantidad + 1);
  };

  const restar = () => {
    if (cantidad > 1) setCantidad(cantidad - 1);
  };

  const manejarAgregar = () => {
    if (!usuario) {
      navigate('/login');
      return;
    }
    agregarAlCarrito(producto, cantidad);
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1500);
  };

  return (
    <div className="tarjeta-guitarra" style={{ position: 'relative' }}>
      {oferta && (
        <span
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            backgroundColor: '#C86414',
            color: '#fff',
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: 'bold',
            zIndex: 1
          }}
        >
          OFERTA
        </span>
      )}

      {imagenUrl && <img src={imagenUrl} alt={nombre} className="tarjeta-img" />}
      <h3>{nombre}</h3>
      <p>ARS ${Number(precio || 0).toLocaleString('es-AR')}</p>
      <p>Stock: {stock}</p>

      {stock > 0 && (
        <>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', margin: '10px 0' }}>
            <button type="button" onClick={restar} className="tarjeta-btn" style={{ padding: '4px 12px', width: 'auto' }}>-</button>
            <span>{cantidad}</span>
            <button type="button" onClick={sumar} className="tarjeta-btn" style={{ padding: '4px 12px', width: 'auto' }}>+</button>
          </div>

          <button type="button" onClick={manejarAgregar} className="tarjeta-btn">
            {agregado ? '¡Agregado!' : 'Agregar al carrito'}
          </button>
        </>
      )}
    </div>
  );
}

export default Item;