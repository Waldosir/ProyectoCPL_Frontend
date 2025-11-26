import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import './Login.css';

const AdminLogin = () => {
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const envUser = import.meta.env.VITE_ADMIN_USER || '';
    const envPass = import.meta.env.VITE_ADMIN_PASS || '';

    // quick client-side check against .env values
    if (user !== envUser || password !== envPass) {
      setError('Credenciales de admin inválidas');
      setLoading(false);
      return;
    }

    // If el .env concuerda, mandar al backend para obtener token JWT
    (async () => {
      try {
        const result = await api.login(user, password);
        const token = result?.jwt || result?.token || null;
        if (!token) {
          throw new Error('No se recibió token del servidor');
        }

        // mark as admin and persist token (remember = true)
        login({ username: user, role: 'admin' }, token, true);
        navigate('/admin/home');
      } catch (err) {
        console.error('Admin login error', err);
        setError(err.message || 'Error al autenticar con el servidor');
      } finally {
        setLoading(false);
      }
    })();
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Admin</h1>
        <h2>Admin Login</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Usuario</label>
            <input value={user} onChange={(e) => setUser(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button className="login-button" disabled={loading}>{loading ? 'Entrando...' : 'Entrar'}</button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
