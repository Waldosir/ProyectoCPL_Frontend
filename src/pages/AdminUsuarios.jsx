import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

const AdminUsuarios = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      // Use the API sign endpoint to create a new user
      await api.sign(username, password);
      setMessage({ type: 'success', text: `Usuario '${username}' creado correctamente.` });
      setUsername('');
      setPassword('');
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Error creando usuario' });
    } finally {
      setLoading(false);
    }
  };

  const goHome = () => navigate('/admin/home');

  return (
    <div style={{ padding: 20 }}>
      <h2>Crear Usuario</h2>
      {message && (
        <div style={{ marginBottom: 10, color: message.type === 'error' ? 'crimson' : 'green' }}>{message.text}</div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 420 }}>
        <label>
          Usuario (email)
          <input value={username} onChange={(e) => setUsername(e.target.value)} required />
        </label>

        <label>
          Contraseña
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" disabled={loading}>{loading ? 'Creando...' : 'Crear usuario'}</button>
          <button type="button" onClick={goHome}>Volver al inicio</button>
        </div>
      </form>
    </div>
  );
};

export default AdminUsuarios;
