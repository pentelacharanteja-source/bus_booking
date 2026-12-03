
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const [f, setF] = useState({ id: '', password: '' });
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const nav = useNavigate();
  const from = useLocation().state?.from || '/';

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setNote('');

    if (!f.id.trim() || !f.password) {
      setErr('Enter your email and password');
      return;
    }

    setLoading(true);

    const message = await login(f.id.trim(), f.password);

    setLoading(false);

    if (message) {
      setErr(message);
    } else {
      nav(from, { replace: true });
    }
  };

  return (
    <form
      className="card"
      style={{ maxWidth: 420, margin: '0 auto' }}
      onSubmit={submit}
      noValidate
    >
      <h2>Login</h2>

      <Input
        label="Email"
        type="email"
        value={f.id}
        onChange={(e) => setF({ ...f, id: e.target.value })}
      />

      <Input
        label="Password"
        type="password"
        value={f.password}
        onChange={(e) => setF({ ...f, password: e.target.value })}
      />

      {err && <p className="err">{err}</p>}
      {note && <p className="ok">{note}</p>}

      <p>
        <a
          href="#forgot"
          onClick={async (e) => {
            e.preventDefault();

            if (!f.id.trim()) {
              setErr('Enter your email address first');
              return;
            }

            const { supabase } = await import('../supabaseClient.js');

            const { error } = await supabase.auth.resetPasswordForEmail(
              f.id.trim().toLowerCase()
            );

            if (error) {
              setErr(error.message);
            } else {
              setNote('Password reset email sent. Check your inbox.');
            }
          }}
        >
          Forgot password?
        </a>
      </p>

      <Button disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </Button>

      <p>
        New here? <Link to="/register">Create account</Link>
      </p>
    </form>
  );
}
