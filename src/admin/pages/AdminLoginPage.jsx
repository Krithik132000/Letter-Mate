import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const { login, isAuthenticated } = useAuth();
  const [values, setValues] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  const submit = (event) => {
    event.preventDefault();
    if (login(values.username, values.password)) {
      navigate(location.state?.from?.pathname || '/admin', { replace: true });
    } else {
      setError('The username or password is incorrect. Please try again.');
    }
  };

  return (
    <main className="login-page">
      <div className="login-brand">
        <Link to="/">
          <ArrowLeft size={17} /> Back to student site
        </Link>
        <div>
          <span className="section-kicker">Administrator access</span>
          <h1>
            Shape every letter
            <br />
            students can create.
          </h1>
          <p>Manage fields, language, availability, and ordering - all without touching the code.</p>
        </div>
      </div>
      <div className="login-card">
        <span className="login-icon">
          <LockKeyhole />
        </span>
        <h2>Welcome back</h2>
        <p>Sign in to manage letter formats.</p>
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        <form onSubmit={submit}>
          <label>
            Username
            <input
              className="form-control"
              autoComplete="username"
              value={values.username}
              onChange={(event) => setValues((current) => ({ ...current, username: event.target.value }))}
              required
            />
          </label>
          <label>
            Password
            <input
              className="form-control"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))}
              required
            />
          </label>
          <button className="btn btn-primary btn-lg w-100">Sign in</button>
        </form>
        <div className="demo-note">
          <b>Demo access</b>
          <span>admin / hisollava</span>
        </div>
      </div>
    </main>
  );
}
