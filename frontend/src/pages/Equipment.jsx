import { useState } from 'react';
import { Link } from 'react-router-dom';
import BookingForm from '../components/BookingForm';
import { useLoad } from '../useLoad';

export default function Equipment() {
  const { data, error, reload } = useLoad('/equipment');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState(null);
  const [booked, setBooked] = useState('');

  const items = data || [];
  const categories = [...new Set(items.map((item) => item.category))].sort();
  const text = search.trim().toLowerCase();
  const visible = items.filter((item) =>
    (!category || item.category === category)
    && `${item.name} ${item.description}`.toLowerCase().includes(text));

  return (
    <>
      <h1>Equipment</h1>
      <div className="filters">
        <input type="search" placeholder="Search equipment" aria-label="Search equipment"
          value={search} onChange={(e) => setSearch(e.target.value)} data-testid="search" />
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((name) => <option key={name}>{name}</option>)}
        </select>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {booked && (
        <p className="success" role="status" data-testid="booking-success">
          Request sent for {booked}. <Link to="/bookings">See my bookings</Link>
        </p>
      )}
      {data && !visible.length && <p>No equipment matches your search.</p>}
      <ul className="tags">
        {visible.map((item) => (
          <li key={item.id} className="tag" data-testid="equipment-card">
            <span className="tag-id">EQ-{String(item.id).padStart(4, '0')}</span>
            <h2>{item.name}</h2>
            <p>{item.description}</p>
            <dl>
              <div><dt>Category</dt><dd>{item.category}</dd></div>
              <div><dt>Location</dt><dd>{item.location}</dd></div>
              <div><dt>Free today</dt><dd>{item.available_today} of {item.total_quantity}</dd></div>
            </dl>
            <button type="button" onClick={() => { setBooked(''); setSelected(item); }}
              data-testid="book-button">Book</button>
          </li>
        ))}
      </ul>
      {selected && (
        <BookingForm item={selected} onClose={() => setSelected(null)}
          onBooked={() => { setBooked(selected.name); setSelected(null); reload(); }} />
      )}
    </>
  );
}
