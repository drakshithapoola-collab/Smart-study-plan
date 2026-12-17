import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function AuthForm({ isRegister }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const field = (name) => ({
    value: form[name], required: true,
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const submit = async (e) => {
    e.preventDefault();
    if (isRegister && !form.name.trim()) return setError('Enter your name');
    if (isRegister && form.password.length < 6) return setError('Password must be at least 6 characters');
    setBusy(true);
    setError('');
    try {
      login(await api(`/auth/${isRegister ? 'register' : 'login'}`, 'POST', form));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="panel form" onSubmit={submit}>
        <h1>Smart Study Planner</h1>
        <p>{isRegister ? 'Create your account' : 'Log in to see your study plan'}</p>
        {error && <p className="error">{error}</p>}
        {isRegister && <label>Name<input {...field('name')} /></label>}
        <label>Email<input type="email" {...field('email')} /></label>
        <label>Password<input type="password" {...field('password')} /></label>
        <button className="btn" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}</button>
        <p>
          {isRegister ? 'Already registered? ' : 'New here? '}
          <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Create an account'}</Link>
        </p>
      </form>
    </div>
  );
}
