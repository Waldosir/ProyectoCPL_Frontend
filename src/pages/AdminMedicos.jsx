import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';

const emptyMedico = { nombre:'', apellidoPaterno:'', apellidoMaterno:'', correo:'', telefono:'', especialidad:'' };

const AdminMedicos = () => {
  const [medicos, setMedicos] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyMedico);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.medicos.read();
      setMedicos(data || []);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };
  const goHome = () => {
    // Navigate to the admin home page. Adjust path if your app serves under a different root or port.
    window.location.href = '/admin/home';
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.medicos.update(editing, form);
      } else {
        await api.medicos.create(form);
      }
      setForm(emptyMedico);
      setEditing(null);
      await load();
    } catch (err) { alert(err.message || err); }
  };

  const handleEdit = (p) => { setEditing(p.id); setForm({ ...p }); };
  const handleDelete = async (id) => { if (!window.confirm('Confirmar?')) return; await api.medicos.delete(id); await load(); };

  return (
    <div style={{padding:20}}>
      <h2>Médicos</h2>
      <div style={{display:'flex',gap:20}}>
        <div style={{flex:1}}>
          <form onSubmit={handleSubmit}>
            <input placeholder="Nombre" value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} required />
            <input placeholder="Apellido Paterno" value={form.apellidoPaterno} onChange={e=>setForm({...form,apellidoPaterno:e.target.value})} />
            <input placeholder="Apellido Materno" value={form.apellidoMaterno} onChange={e=>setForm({...form,apellidoMaterno:e.target.value})} />
            <input placeholder="Correo" value={form.correo} onChange={e=>setForm({...form,correo:e.target.value})} />
            <input placeholder="Teléfono" value={form.telefono} onChange={e=>setForm({...form,telefono:e.target.value})} />
            <input placeholder="Especialidad" value={form.especialidad} onChange={e=>setForm({...form,especialidad:e.target.value})} />
            <div style={{marginTop:8}}>
              <button type="submit">{editing? 'Actualizar' : 'Crear'}</button>
              {editing && <button type="button" onClick={()=>{setEditing(null);setForm(emptyMedico);}}>Cancelar</button>}
            </div>
          </form>
        </div>

        <div style={{flex:2}}>
          <h3>Lista</h3>
          {loading ? <div>Loading...</div> : (
            <table border="1" cellPadding="6">
              <thead><tr><th>ID</th><th>Nombre</th><th>Especialidad</th><th>Correo</th><th></th></tr></thead>
              <tbody>
                {medicos.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.nombre} {p.apellidoPaterno}</td>
                    <td>{p.especialidad}</td>
                    <td>{p.correo}</td>
                    <td>
                      <button onClick={()=>handleEdit(p)}>Edit</button>
                      <button onClick={()=>handleDelete(p.id)}>Delete</button>
                      <a style={{marginLeft:8}} href={`/admin/medicos/${p.id}`}>View</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <button onClick={goHome}>Volver al inicio</button>
      </div>
    </div>
  );
};

export default AdminMedicos;
