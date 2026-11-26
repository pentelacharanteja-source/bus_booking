import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const [f, setF] = useState({ id: '', password: '' });
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const { login } = useAuth();
  const nav = useNavigate();
  const from = useLocation().state?.from || '/';
  const submit = (e) => {
    e.preventDefault();
    if (!f.id || !f.password) return setErr('Enter your email or mobile number and password');
    const m = login(f.id.trim(), f.password);
    m ? setErr(m) : nav(from, { replace: true });
  };
  return (
    <form className="card" style={{ maxWidth: 420, margin: '0 auto' }} onSubmit={submit} noValidate>
      <h2>Login</h2><p className="muted">Demo account: demo@bus.test / Password@123</p>
      <Input label="Email or mobile number" value={f.id} onChange={(e) => setF({ ...f, id: e.target.value })} />
      <Input label="Password" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      {err && <p className="err">{err}</p>}{note && <p className="ok">{note}</p>}
      <p><a href="#forgot" onClick={(e) => { e.preventDefault(); setNote('Demo: a reset link would be emailed here. BACKEND: add forgot-password API.'); }}>Forgot password?</a></p>
      <Button>Login</Button><p>New here? <Link to="/register">Create account</Link></p>
    </form>
  );
}
