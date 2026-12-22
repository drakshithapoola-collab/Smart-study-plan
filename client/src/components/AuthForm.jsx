
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function AuthForm({ isRegister }) {
  const { login } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);

  const field = (name) => ({
    value: form[name],
    required: true,
    onChange: (e) =>
      setForm({ ...form, [name]: e.target.value }),
  });

  const submit = async (e) => {
    e.preventDefault();

    if (isRegister && !form.name.trim()) {
      return setError('Enter your name');
    }

    if (isRegister && form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setBusy(true);
    setSlow(false);
    setError('');

    const timer = setTimeout(() => {
      setSlow(true);
    }, 5000);

    try {
      const result = await api(
        `/auth/${isRegister ? 'register' : 'login'}`,
        'POST',
        form
      );

      login(result);
    } catch (err) {
      setError(err.message);
    } finally {
      clearTimeout(timer);
      setBusy(false);
      setSlow(false);
    }
  };

  return (
    <div className="auth">
      <form className="panel form" onSubmit={submit}>
        <h1>Smart Study Planner</h1>

        <p>
          {isRegister
            ? 'Create your account'
            : 'Log in to see your study plan'}
        </p>

        {busy && slow && !isRegister && (
          <div className="server-loading">
            <p>⏳ Waking up the server...</p>
            <small>
              Please wait while we prepare your study planner.
              This may take a minute.
            </small>
          </div>
        )}

        {error && <p className="error">{error}</p>}

        {isRegister && (
          <label>
            Name
            <input {...field('name')} />
          </label>
        )}

        <label>
          Email
          <input type="email" {...field('email')} />
        </label>

        <label>
          Password
          <input type="password" {...field('password')} />
        </label>

        <button className="btn" disabled={busy}>
          {busy
            ? 'Please wait...'
            : isRegister
              ? 'Register'
              : 'Log in'}
        </button>

        <p>
          {isRegister ? 'Already registered? ' : 'New here? '}
          <Link to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </div>
  );
}
