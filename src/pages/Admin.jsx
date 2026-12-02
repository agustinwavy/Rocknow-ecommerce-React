import { useEffect, useState } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';

function Admin() {
  const { logout, usuario } = useAuth();
  const [ordenes, setOrdenes] = useState([]); 

  const [productos, setProductos] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [imagen, setImagen] = useState('');
  const [oferta, setOferta] = useState(false);
  const [errorProd, setErrorProd] = useState('');

  const [cupones, setCupones] = useState([]);
  const [codigoCupon, setCodigoCupon] = useState('');
  const [descuentoCupon, setDescuentoCupon] = useState('');
  const [errorCupon, setErrorCupon] = useState('');

  const cargarDatos = async () => {
    const snapProd = await getDocs(collection(db, 'productos'));
    setProductos(snapProd.docs.map((d) => ({ id: d.id, ...d.data() })));

    const snapCup = await getDocs(collection(db, 'cupones'));
    setCupones(snapCup.docs.map((d) => ({ id: d.id, ...d.data() })));

    const snapOrd = await getDocs(collection(db, 'ordenes'));
    setOrdenes(snapOrd.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  const eliminarOrden = async (id) => {
    await deleteDoc(doc(db, 'ordenes', id));
    cargarDatos();
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  // --- CRUD PRODUCTOS ---
  const limpiarFormProducto = () => {
    setEditandoId(null);
    setNombre('');
    setPrecio('');
    setStock('');
    setImagen('');
    setOferta(false);
    setErrorProd('');
  };

  const guardarProducto = async (e) => {
    e.preventDefault();
    setErrorProd('');

    if (!nombre.trim()) return setErrorProd('El nombre es obligatorio.');
    if (Number(precio) <= 0 || isNaN(Number(precio))) return setErrorProd('El precio debe ser mayor a 0.');
    if (Number(stock) < 0 || stock === '' || isNaN(Number(stock))) return setErrorProd('El stock debe ser 0 o mayor.');
    if (!imagen.trim()) return setErrorProd('Ingresá una URL web o ruta local de imagen.');

    const datos = {
      nombre: nombre.trim(),
      precio: Number(precio),
      stock: Number(stock),
      imagen: imagen.trim(),
      oferta: Boolean(oferta)
    };

    try {
      if (editandoId) {
        await updateDoc(doc(db, 'productos', editandoId), datos);
      } else {
        await addDoc(collection(db, 'productos'), datos);
      }
      limpiarFormProducto();
      cargarDatos();
    } catch (err) {
      console.error(err);
      setErrorProd('Error al guardar el producto en Firestore.');
    }
  };

  const seleccionarParaEditar = (prod) => {
    setEditandoId(prod.id);
    setNombre(prod.nombre);
    setPrecio(prod.precio);
    setStock(prod.stock);
    setImagen(prod.imagen);
    setOferta(Boolean(prod.oferta));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eliminarProducto = async (id) => {
    if (!window.confirm('¿Seguro que querés eliminar este producto?')) return;
    await deleteDoc(doc(db, 'productos', id));
    cargarDatos();
  };

  // --- CRUD CUPONES ---
  const crearCupon = async (e) => {
    e.preventDefault();
    setErrorCupon('');

    if (!codigoCupon.trim()) return setErrorCupon('Ingresá un código de cupón.');
    const desc = Number(descuentoCupon);
    if (desc <= 0 || desc > 100 || isNaN(desc)) return setErrorCupon('El descuento debe estar entre 1% y 100%.');

    await addDoc(collection(db, 'cupones'), {
      codigo: codigoCupon.trim().toUpperCase(),
      descuento: desc
    });

    setCodigoCupon('');
    setDescuentoCupon('');
    cargarDatos();
  };

  const eliminarCupon = async (id) => {
    await deleteDoc(doc(db, 'cupones', id));
    cargarDatos();
  };

  const inputStyle = { padding: '10px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#111', color: '#fff' };

  return (
    <section style={{ padding: '40px 20px', maxWidth: '1100px', margin: '0 auto', color: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '30px' }}>
        <h2>PANEL DE ADMINISTRACIÓN</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.9rem', color: '#aaa' }}>{usuario?.email}</span>
          <button
            type="button"
            onClick={logout}
            style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* SECCIÓN 1: FORMULARIO CREAR / EDITAR PRODUCTO */}
      <div style={{ backgroundColor: '#1a1a1a', padding: '24px', borderRadius: '12px', border: '1px solid #2d2d2d', marginBottom: '30px' }}>
        <h3 style={{ color: '#C86414', marginBottom: '16px' }}>
          {editandoId ? 'Editar Producto' : 'Agregar Nuevo Producto'}
        </h3>

        {errorProd && <p style={{ color: '#ff4d4d', marginBottom: '12px' }}>{errorProd}</p>}

        <form onSubmit={guardarProducto} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <input type="text" placeholder="Nombre del producto" value={nombre} onChange={(e) => setNombre(e.target.value)} style={{ ...inputStyle, flex: '1 1 200px' }} />
          <input type="number" placeholder="Precio (ARS)" value={precio} onChange={(e) => setPrecio(e.target.value)} style={{ ...inputStyle, width: '140px' }} />
          <input type="number" placeholder="Stock" value={stock} onChange={(e) => setStock(e.target.value)} style={{ ...inputStyle, width: '100px' }} />
          <input type="text" placeholder="URL de imagen o nombre en assets" value={imagen} onChange={(e) => setImagen(e.target.value)} style={{ ...inputStyle, flex: '1 1 240px' }} />

          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input type="checkbox" checked={oferta} onChange={(e) => setOferta(e.target.checked)} />
            En Oferta
          </label>

          <button type="submit" style={{ backgroundColor: '#C86414', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
            {editandoId ? 'Guardar Cambios' : 'Agregar Producto'}
          </button>

          {editandoId && (
            <button type="button" onClick={limpiarFormProducto} style={{ backgroundColor: '#444', color: '#fff', border: 'none', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer' }}>
              Cancelar
            </button>
          )}
        </form>
      </div>

      {/* SECCIÓN 2: LISTADO DE PRODUCTOS CON EDITAR Y ELIMINAR */}
      <div style={{ backgroundColor: '#1a1a1a', padding: '24px', borderRadius: '12px', border: '1px solid #2d2d2d', marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '16px' }}>Listado de Productos ({productos.length})</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {productos.map((prod) => (
            <div key={prod.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', padding: '12px', backgroundColor: '#111', borderRadius: '8px', border: '1px solid #2a2a2a' }}>
              <div>
                <strong>{prod.nombre}</strong> — ARS ${Number(prod.precio).toLocaleString('es-AR')} — Stock: {prod.stock}{' '}
                {prod.oferta && <span style={{ backgroundColor: '#C86414', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', marginLeft: '6px' }}>OFERTA</span>}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" onClick={() => seleccionarParaEditar(prod)} style={{ backgroundColor: '#2b6cb0', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>
                  Editar
                </button>
                <button type="button" onClick={() => eliminarProducto(prod.id)} style={{ backgroundColor: '#c53030', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECCIÓN 3: CRUD DE CUPONES */}
      <div style={{ backgroundColor: '#1a1a1a', padding: '24px', borderRadius: '12px', border: '1px solid #2d2d2d' }}>
        <h3 style={{ color: '#C86414', marginBottom: '16px' }}>Gestión de Cupones</h3>
        {errorCupon && <p style={{ color: '#ff4d4d', marginBottom: '12px' }}>{errorCupon}</p>}

        <form onSubmit={crearCupon} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <input type="text" placeholder="Código (ej: ROCK10)" value={codigoCupon} onChange={(e) => setCodigoCupon(e.target.value)} style={inputStyle} />
          <input type="number" placeholder="% Descuento" value={descuentoCupon} onChange={(e) => setDescuentoCupon(e.target.value)} style={{ ...inputStyle, width: '140px' }} />
          <button type="submit" style={{ backgroundColor: '#C86414', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
            Crear Cupón
          </button>
        </form>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {cupones.map((cup) => (
            <div key={cup.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#111', padding: '10px 14px', borderRadius: '8px', border: '1px solid #333' }}>
              <span><strong>{cup.codigo}</strong> ({cup.descuento}% OFF)</span>
              <button type="button" onClick={() => eliminarCupon(cup.id)} style={{ backgroundColor: '#c53030', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <h3 style={{ marginTop: '40px', marginBottom: '16px' }}>Órdenes recibidas ({ordenes.length})</h3>
      {ordenes.length === 0 ? (
        <p style={{ color: '#aaa' }}>Todavía no hay compras registradas.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {ordenes.map((ord) => (
            <div
              key={ord.id}
              style={{
                backgroundColor: '#1a1a1a',
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid #2d2d2d',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px'
              }}
            >
              <div>
                <p style={{ margin: '0 0 4px 0', fontWeight: 'bold', color: '#C86414' }}>
                  {ord.cliente} — {ord.fecha}
                </p>
                <ul style={{ margin: '6px 0', paddingLeft: '18px', color: '#ddd' }}>
                  {ord.items?.map((it, idx) => (
                    <li key={idx}>
                      {it.nombre} (x{it.cantidad}) — ARS ${Number(it.precio * it.cantidad).toLocaleString('es-AR')}
                    </li>
                  ))}
                </ul>
                <p style={{ margin: '6px 0 0 0', fontWeight: 'bold' }}>
                  Total abonado: ARS ${Number(ord.total || 0).toLocaleString('es-AR')}
                  {ord.descuentoAplicado > 0 && ` (${ord.descuentoAplicado}% OFF aplicado)`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => eliminarOrden(ord.id)}
                style={{
                  backgroundColor: '#a32626',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 14px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Admin;