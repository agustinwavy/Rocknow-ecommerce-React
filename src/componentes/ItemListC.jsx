import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import Item from './Item';
import './ItemListC.css';
import bannerImg from '../assets/banner.jpg';

function ItemListC({ soloOfertas = false }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const traerProductos = async () => {
      setCargando(true);
      setError(null);
      try {
        const productosRef = collection(db, 'productos');
        const consulta = soloOfertas
          ? query(productosRef, where('oferta', '==', true))
          : productosRef;

        const snapshot = await getDocs(consulta);
        const lista = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        setProductos(lista);
      } catch (err) {
        console.error('Error al cargar productos:', err);
        setError('No se pudieron cargar los productos.');
      } finally {
        setCargando(false);
      }
    };

    traerProductos();
  }, [soloOfertas]);

  if (cargando) {
    return <p style={{ textAlign: 'center', color: '#fff', padding: '40px' }}>Cargando catálogo...</p>;
  }

  if (error) {
    return <p style={{ textAlign: 'center', color: '#ff4d4d', padding: '40px' }}>{error}</p>;
  }

  return (
    <>
      {soloOfertas && (
        <img
          src={bannerImg}
          alt="Banner Rocknow"
          style={{ width: '100%', height: 'auto', borderRadius: '12px', marginBottom: '30px' }}
        />
      )}

      <div id="catalogo" style={{ width: '100%', padding: '40px 20px', textAlign: 'center' }}>
        <h2 className="h2">
          {soloOfertas ? 'Productos en Oferta' : 'Todos los Productos'}
        </h2>

        {productos.length === 0 ? (
          <p style={{ color: '#aaa', marginTop: '20px' }}>No hay productos disponibles en esta sección.</p>
        ) : (
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '24px',
            justifyContent: 'center',
            alignItems: 'stretch',
            maxWidth: '1200px',
            margin: '0 auto'
          }}>
            {productos.map((guitarra) => (
              <Item key={guitarra.id} producto={guitarra} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default ItemListC;