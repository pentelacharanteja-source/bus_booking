import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { isEmail, isMobile, required } from '../utils/validators.js';

export default function Register() {
  const [f, setF] = useState({ name: '', email: '', mobile: '', password: '', confirm: '' });
  const [errs, setErrs] = useState({});
  const { register } = useAuth();
  const nav = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (required(f.name)) er.name = 'Enter your full name';
    if (!isEmail(f.email)) er.email = 'Enter a valid email address';
    if (!isMobile(f.mobile)) er.mobile = 'Enter a valid 10-digit mobile number';
    if (f.password.length < 8) er.password = 'Use at least 8 characters';
    if (f.confirm !== f.password) er.confirm = 'Passwords do not match';
    if (!Object.keys(er).length) { const m = register({ name: f.name, email: f.email, mobile: f.mobile, password: f.password }); if (m) er.email = m; else return nav('/'); }
    setErrs(er);
  };
  return (
    <form className="card" style={{ maxWidth: 420, margin: '0 auto' }} onSubmit={submit} noValidate>
      <h2>Create account</h2>
      <Input label="Full name" value={f.name} error={errs.name} onChange={set('name')} />
      <Input label="Email" type="email" value={f.email} error={errs.email} onChange={set('email')} />
      <Input label="Mobile number" value={f.mobile} error={errs.mobile} onChange={set('mobile')} />
      <Input label="Password" type="password" value={f.password} error={errs.password} onChange={set('password')} />
      <Input label="Confirm password" type="password" value={f.confirm} error={errs.confirm} onChange={set('confirm')} />
      <br /><Button>Create account</Button><p>Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
