import { createContext, useContext, useEffect, useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { auth } from '../firebase/config';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  const registrar = (email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    return signOut(auth);
  };

  useEffect(() => {
    const desuscribir = onAuthStateChanged(auth, (userActual) => {
      setUsuario(userActual);
      setCargando(false);
    });
    return () => desuscribir();
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, cargando, registrar, login, logout }}>
      {!cargando && children}
    </AuthContext.Provider>
  );
}