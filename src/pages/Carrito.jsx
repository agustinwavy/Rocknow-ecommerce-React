import { useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where, addDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useCarrito } from '../context/CarritoContext';
import { useAuth } from '../context/AuthContext';

function Carrito() {
  const { carrito, eliminarProducto, vaciarCarrito, precioTotal } = useCarrito();
  const [codigoInput, setCodigoInput] = useState('');
  const [descuento, setDescuento] = useState(0);
  const [mensajeCupon, setMensajeCupon] = useState('');
  const [compraRealizada, setCompraRealizada] = useState(false);
  const { usuario } = useAuth();

  const aplicarCupon = async (e) => {
    e.preventDefault();
    setMensajeCupon('');
    if (!codigoInput.trim()) return;

    try {
      const q = query(
        collection(db, 'cupones'),
        where('codigo', '==', codigoInput.trim().toUpperCase())
      );
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setDescuento(0);
        setMensajeCupon('Cupón inválido o inexistente.');
      } else {
        const datos = snapshot.docs[0].data();
        setDescuento(datos.descuento);
        setMensajeCupon(`¡Cupón aplicado! ${datos.descuento}% de descuento.`);
      }
    } catch (err) {
      console.error(err);
      setMensajeCupon('Error al verificar el cupón.');
    }
  };

  const totalConDescuento = precioTotal - (precioTotal * descuento) / 100;

  const finalizarCompra = async () => {
    try {
      const nuevaOrden = {
        cliente: usuario?.email || 'Sin email',
        items: carrito.map((item) => ({
          id: item.id,
          nombre: item.nombre,
          precio: item.precio,
          cantidad: item.cantidad
        })),
        subtotal: precioTotal,
        descuentoAplicado: descuento,
        total: totalConDescuento,
        fecha: new Date().toLocaleString('es-AR')
      };

      await addDoc(collection(db, 'ordenes'), nuevaOrden);

      for (const item of carrito) {
        await updateDoc(doc(db, 'productos', item.id), {
          stock: Math.max(0, item.stock - item.cantidad)
        });
      }

      vaciarCarrito();
      setDescuento(0);
      setCodigoInput('');
      setCompraRealizada(true);
    } catch (err) {
      console.error('Error al registrar la orden:', err);
    }
  };

  if (compraRealizada) {
    return (
      <section style={{ padding: '50px 20px', textAlign: 'center', color: '#fff' }}>
        <h2 style={{ color: '#C86414', marginBottom: '12px' }}>¡Gracias por tu compra en Rocknow!</h2>
        <p style={{ color: '#ccc', marginBottom: '24px' }}>Tu pedido fue procesado correctamente.</p>
        <Link
          to="/productos"
          style={{ backgroundColor: '#C86414', color: '#fff', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}
        >
          Seguir explorando guitarras
        </Link>
      </section>
    );
  }

  if (carrito.length === 0) {
    return (
      <section style={{ padding: '50px 20px', textAlign: 'center', color: '#fff' }}>
        <h2 style={{ marginBottom: '12px' }}>Tu carrito está vacío</h2>
        <p style={{ color: '#aaa', marginBottom: '24px' }}>Todavía no agregaste ningún producto.</p>
        <Link
          to="/productos"
          style={{ backgroundColor: '#C86414', color: '#fff', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}
        >
          Ver catálogo
        </Link>
      </section>
    );
  }

  return (
    <section style={{ padding: '40px 20px', maxWidth: '900px', margin: '0 auto', color: '#fff' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '28px' }}>CARRITO DE COMPRAS</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
        {carrito.map((item) => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              backgroundColor: '#1a1a1a',
              padding: '16px',
              borderRadius: '10px',
              border: '1px solid #2d2d2d'
            }}
          >
            <div>
              <h4 style={{ margin: '0 0 4px' }}>{item.nombre}</h4>
              <p style={{ margin: 0, color: '#aaa', fontSize: '0.9rem' }}>
                Cantidad: {item.cantidad} × ARS ${Number(item.precio).toLocaleString('es-AR')}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <strong style={{ color: '#C86414' }}>
                ARS ${(item.precio * item.cantidad).toLocaleString('es-AR')}
              </strong>
              <button
                onClick={() => eliminarProducto(item.id)}
                style={{ backgroundColor: '#c53030', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* CUPÓN DE DESCUENTO */}
      <div style={{ backgroundColor: '#1a1a1a', padding: '20px', borderRadius: '10px', border: '1px solid #2d2d2d', marginBottom: '24px' }}>
        <form onSubmit={aplicarCupon} style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Código de cupón (ej: ROCK10)"
            value={codigoInput}
            onChange={(e) => setCodigoInput(e.target.value)}
            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#111', color: '#fff', flex: '1 1 200px' }}
          />
          <button
            type="submit"
            style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555', padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Aplicar Cupón
          </button>
        </form>
        {mensajeCupon && (
          <p style={{ marginTop: '10px', marginBottom: 0, color: descuento > 0 ? '#48bb78' : '#ff4d4d', fontSize: '0.9rem' }}>
            {mensajeCupon}
          </p>
        )}
      </div>

      {/* TOTAL Y ACCIONES */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', backgroundColor: '#1a1a1a', padding: '20px', borderRadius: '10px', border: '1px solid #2d2d2d' }}>
        <div>
          <p style={{ margin: '0 0 4px', color: '#aaa' }}>
            Subtotal: ARS ${precioTotal.toLocaleString('es-AR')}
          </p>
          {descuento > 0 && (
            <p style={{ margin: '0 0 4px', color: '#48bb78' }}>
              Descuento ({descuento}%): -ARS ${((precioTotal * descuento) / 100).toLocaleString('es-AR')}
            </p>
          )}
          <h3 style={{ margin: 0, color: '#C86414' }}>
            Total: ARS ${totalConDescuento.toLocaleString('es-AR')}
          </h3>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={vaciarCarrito}
            style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer' }}
          >
            Vaciar carrito
          </button>
          <button
            onClick={finalizarCompra}
            style={{ backgroundColor: '#C86414', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Finalizar compra
          </button>
        </div>
      </div>
    </section>
  );
}

export default Carrito;