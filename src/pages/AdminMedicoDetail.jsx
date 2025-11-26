import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

const AdminMedicoDetail = () => {
  const { id } = useParams();
  const [medico, setMedico] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const navigate = useNavigate();

  const load = async () => {
    try {
      const data = await api.medicos.get(id);
      setMedico(data);
      setForm({ ...data });
    } catch (err) {
      alert(err.message || 'Failed to load medico');
      navigate('/admin/medicos');
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.medicos.update(id, form);
      setEditing(false);
      await load();
    } catch (err) { alert(err.message || err); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Confirm delete?')) return;
    try {
      await api.medicos.delete(id);
      navigate('/admin/medicos');
    } catch (err) { alert(err.message || err); }
  };

  if (!medico) return <div style={{padding:20}}>Loading...</div>;

  return (
    <div style={{padding:20}}>
      <h2>Medico #{medico.id}</h2>
      {!editing ? (
        <div>
          <p><strong>Nombre:</strong> {medico.nombre} {medico.apellidoPaterno} {medico.apellidoMaterno}</p>
          <p><strong>Especialidad:</strong> {medico.especialidad}</p>
          <p><strong>Correo:</strong> {medico.correo}</p>
          <p><strong>Teléfono:</strong> {medico.telefono}</p>
          <div style={{marginTop:12}}>
            <button onClick={()=>setEditing(true)}>Editar</button>
            <button onClick={handleDelete} style={{marginLeft:8}}>Borrar</button>
            <button onClick={()=>navigate('/admin/medicos')} style={{marginLeft:8}}>Volver</button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave}>
          <input value={form.nombre||''} onChange={e=>setForm({...form,nombre:e.target.value})} required />
          <input value={form.apellidoPaterno||''} onChange={e=>setForm({...form,apellidoPaterno:e.target.value})} />
          <input value={form.apellidoMaterno||''} onChange={e=>setForm({...form,apellidoMaterno:e.target.value})} />
          <input value={form.especialidad||''} onChange={e=>setForm({...form,especialidad:e.target.value})} />
          <input value={form.correo||''} onChange={e=>setForm({...form,correo:e.target.value})} />
          <input value={form.telefono||''} onChange={e=>setForm({...form,telefono:e.target.value})} />
          <div style={{marginTop:8}}>
            <button type="submit">Guardar</button>
            <button type="button" onClick={()=>setEditing(false)} style={{marginLeft:8}}>Cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AdminMedicoDetail;
