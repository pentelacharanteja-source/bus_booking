import { createContext, useContext } from 'react';
import useLocalStorage from '../hooks/useLocalStorage.js';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);
const DEMO = { name: 'Demo User', email: 'demo@bus.test', mobile: '9876543210', password: 'Password@123' };

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage('user', null);
  const [users, setUsers] = useLocalStorage('users', [DEMO]); // BACKEND: accounts will live on the server

  // BACKEND: replace with loginUser(); store the returned token in localStorage('token').
  const login = (id, password) => {
    const u = users.find((x) => (x.email === id.toLowerCase() || x.mobile === id) && x.password === password);
    if (!u) return 'Incorrect email/mobile or password';
    setUser({ name: u.name, email: u.email, mobile: u.mobile });
    return '';
  };
  // BACKEND: replace with registerUser().
  const register = (data) => {
    if (users.some((x) => x.email === data.email.toLowerCase())) return 'An account with this email already exists';
    setUsers([...users, { ...data, email: data.email.toLowerCase() }]);
    setUser({ name: data.name, email: data.email.toLowerCase(), mobile: data.mobile });
    return '';
  };
  const logout = () => { setUser(null); localStorage.removeItem('token'); };
  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}
