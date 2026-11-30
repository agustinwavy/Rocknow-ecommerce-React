import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CarritoProvider } from './context/CarritoContext';
import RutaProtegida from './componentes/RutaProtegida';
import Layout from './componentes/Layout';
import ItemListC from './componentes/ItemListC';
import Carrito from './pages/Carrito';
import Login from './pages/Login';
import Admin from './pages/Admin';
import ScrollArriba from './componentes/ScrollArriba';

function App() {
  return (
    <AuthProvider>
      <CarritoProvider>
        <BrowserRouter>
          <ScrollArriba />
          <Layout>
            <Routes>
              <Route path="/" element={<ItemListC soloOfertas={true} />} />
              <Route path="/productos" element={<ItemListC soloOfertas={false} />} />
              <Route path="/carrito" element={<Carrito />} />
              <Route path="/login" element={<Login />} />
              <Route
                path="/admin"
                element={
                  <RutaProtegida>
                    <Admin />
                  </RutaProtegida>
                }
              />
            </Routes>
          </Layout>
        </BrowserRouter>
      </CarritoProvider>
    </AuthProvider>
  );
}

export default App;