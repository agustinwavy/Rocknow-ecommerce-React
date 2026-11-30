import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ADMIN_EMAIL = 'entrandopagina@gmail.com';

function Login() {
  const [esRegistro, setEsRegistro] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, registrar, usuario, logout } = useAuth();
  const navigate = useNavigate();

  const esAdmin = usuario?.email === ADMIN_EMAIL;

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      let credencial;
      if (esRegistro) {
        credencial= await registrar(email, password);
      } else {
        credencial= await login(email, password);
      }

      if (credencial.user?.email === ADMIN_EMAIL) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error(err);
      setError('Error en las credenciales o la contraseña debe tener al menos 6 caracteres.');
    }
  };

  if (usuario) {
    return (
      <section style={{ padding: '40px 20px', textAlign: 'center', color: '#fff' }}>
        <h2>Sesión iniciada como {usuario.email}</h2>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '20px' }}>
          {esAdmin && (
            <button
              onClick={() => navigate('/admin')}
              style={{ backgroundColor: '#C86414', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Ir al Panel Admin
            </button>
          )}
          <button
            onClick={logout}
            style={{ backgroundColor: '#333', color: '#fff', border: '1px solid #555', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer' }}
          >
            Cerrar sesión
          </button>
        </div>
      </section>
    );
  }

  return (
    <section style={{ padding: '40px 20px', maxWidth: '400px', margin: '0 auto', color: '#fff' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
        {esRegistro ? 'REGISTRAR CUENTA' : 'INICIAR SESIÓN'}
      </h2>

      {error && <p style={{ color: '#ff4d4d', textAlign: 'center', marginBottom: '12px' }}>{error}</p>}

      <form onSubmit={manejarSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', backgroundColor: '#1a1a1a', padding: '24px', borderRadius: '12px', border: '1px solid #2d2d2d' }}>
        <input
          type="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#111', color: '#fff' }}
        />
        <input
          type="password"
          placeholder="Contraseña (mín. 6 caracteres)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#111', color: '#fff' }}
        />
        <button
          type="submit"
          style={{ backgroundColor: '#C86414', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          {esRegistro ? 'Registrarse' : 'Ingresar'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.9rem', color: '#ccc' }}>
        {esRegistro ? '¿Ya tenés cuenta?' : '¿No tenés cuenta?'}{' '}
        <button
          type="button"
          onClick={() => { setEsRegistro(!esRegistro); setError(''); }}
          style={{ background: 'none', border: 'none', color: '#C86414', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}
        >
          {esRegistro ? 'Iniciá sesión' : 'Registrate acá'}
        </button>
      </p>
    </section>
  );
}

export default Login;