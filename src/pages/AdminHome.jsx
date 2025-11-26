import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AdminHome.css';

const AdminHome = () => {
  const { logout, user } = useAuth();

  return (
    <div className="admin-home">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Panel de Administración</h1>
          <p className="admin-subtitle">Gestiona pacientes y médicos — acceso privado</p>
        </div>

        <div className="admin-actions">
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:12,color:'#6b7280'}}>Conectado como</div>
            <div style={{fontWeight:700}}>{user?.username}</div>
          </div>
          <button className="btn" onClick={() => window.location.href = '/'}>Ir al sitio</button>
          <button className="btn secondary" onClick={() => { logout(); window.location.href = '/'; }}>Cerrar sesión</button>
        </div>
      </div>

      <div className="card-grid">
        <div className="admin-card">
          <div className="card-title">Pacientes</div>
          <div className="card-desc">Crear, editar y eliminar registros de pacientes. Consulta y búsqueda rápida.</div>
          <div className="card-links">
            <Link to="/admin/pacientes" className="btn">Ir a Pacientes</Link>
          </div>
        </div>

        <div className="admin-card">
          <div className="card-title">Médicos</div>
          <div className="card-desc">Administra médicos: especialidades, datos de contacto y horarios.</div>
          <div className="card-links">
            <Link to="/admin/medicos" className="btn">Ir a Médicos</Link>
          </div>
        </div>

        <div className="admin-card">
          <div className="card-title">Usuarios</div>
          <div className="card-desc">Crear cuentas de usuario para el sistema (email y contraseña).</div>
          <div className="card-links">
            <Link to="/admin/usuarios" className="btn">Ir a Usuarios</Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminHome;
