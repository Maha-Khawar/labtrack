import { useState } from 'react';
import { api } from '../api';
import { useLoad } from '../useLoad';

const EMPTY = { name: '', category: '', description: '', location: '', total_quantity: 1 };

export default function ManageEquipment() {
  const { data, error, reload } = useLoad('/equipment');
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');

  const field = (name) => ({
    name, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  async function run(path, options) {
    setFormError('');
    try {
      await api(path, options);
      setForm(EMPTY);
      reload();
    } catch (err) {
      setFormError(err.message);
    }
  }

  function save(event) {
    event.preventDefault();
    const { id, name, category, description, location } = form;
    const body = { name, category, description, location, total_quantity: Number(form.total_quantity) };
    run(id ? `/equipment/${id}` : '/equipment', { method: id ? 'PUT' : 'POST', body });
  }

  return (
    <>
      <h1>Manage equipment</h1>
      <form className="panel" onSubmit={save}>
        <h2>{form.id ? `Edit ${form.name}` : 'Add equipment'}</h2>
        <div className="row">
          <label>Name<input {...field('name')} required maxLength={120} /></label>
          <label>Category<input {...field('category')} required maxLength={60} /></label>
          <label>Location<input {...field('location')} required maxLength={100} /></label>
          <label>Total units<input {...field('total_quantity')} type="number" min="1" required /></label>
        </div>
        <label>Description<input {...field('description')} /></label>
        {(formError || error) && <p className="error" role="alert">{formError || error}</p>}
        <div className="actions">
          <button type="submit">{form.id ? 'Save changes' : 'Add equipment'}</button>
          {form.id && <button type="button" className="secondary" onClick={() => setForm(EMPTY)}>Cancel edit</button>}
        </div>
      </form>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Location</th><th>Units</th><th>Action</th></tr></thead>
          <tbody>
            {(data || []).map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td><td>{item.category}</td><td>{item.location}</td>
                <td>{item.total_quantity}</td>
                <td className="nowrap">
                  <button type="button" className="small secondary" onClick={() => setForm(item)}>Edit</button>{' '}
                  <button type="button" className="small secondary" onClick={() => {
                    if (window.confirm(`Delete ${item.name}?`)) run(`/equipment/${item.id}`, { method: 'DELETE' });
                  }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
