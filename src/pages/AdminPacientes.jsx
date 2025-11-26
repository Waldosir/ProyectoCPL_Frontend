import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';

const emptyPaciente = { nombre:'', apellidoPaterno:'', apellidoMaterno:'', correo:'', telefono:'', curp:'' };

const AdminPacientes = () => {
  const [pacientes, setPacientes] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPaciente);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.pacientes.read();
      setPacientes(data || []);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.pacientes.update(editing, form);
      } else {
        await api.pacientes.create(form);
      }
      setForm(emptyPaciente);
      setEditing(null);
      await load();
    } catch (err) { alert(err.message || err); }
  };

  const handleEdit = (p) => { setEditing(p.id); setForm({ ...p }); };
  const handleDelete = async (id) => { if (!window.confirm('Confirmar?')) return; await api.pacientes.delete(id); await load(); };

  const goHome = () => {
    // Navigate to the admin home page. Adjust path if your app serves under a different root or port.
    window.location.href = '/admin/home';
  };

  return (
    <div style={{padding:20}}>
      <h2>Pacientes</h2>
      <div style={{display:'flex',gap:20}}>
        <div style={{flex:1}}>
          <form onSubmit={handleSubmit}>
            <input placeholder="Nombre" value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} required />
            <input placeholder="Apellido Paterno" value={form.apellidoPaterno} onChange={e=>setForm({...form,apellidoPaterno:e.target.value})} />
            <input placeholder="Apellido Materno" value={form.apellidoMaterno} onChange={e=>setForm({...form,apellidoMaterno:e.target.value})} />
            <input placeholder="Correo" value={form.correo} onChange={e=>setForm({...form,correo:e.target.value})} />
            <input placeholder="Teléfono" value={form.telefono} onChange={e=>setForm({...form,telefono:e.target.value})} />
            <input placeholder="CURP" value={form.curp} onChange={e=>setForm({...form,curp:e.target.value})} />
            <div style={{marginTop:8}}>
              <button type="submit">{editing? 'Actualizar' : 'Crear'}</button>
              {editing && <button type="button" onClick={()=>{setEditing(null);setForm(emptyPaciente);}}>Cancelar</button>}
            </div>
          </form>
        </div>
        

        <div style={{flex:2}}>
          <h3>Lista</h3>
          {loading ? <div>Loading...</div> : (
            <table border="1" cellPadding="6">
              <thead><tr><th>ID</th><th>Nombre</th><th>CURP</th><th>Correo</th><th></th></tr></thead>
              <tbody>
                {pacientes.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.nombre} {p.apellidoPaterno}</td>
                    <td>{p.curp}</td>
                    <td>{p.correo}</td>
                    <td>
                      <button onClick={()=>handleEdit(p)}>Edit</button>
                      <button onClick={()=>handleDelete(p.id)}>Delete</button>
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

export default AdminPacientes;
