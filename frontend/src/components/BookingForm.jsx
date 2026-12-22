import { useEffect, useRef, useState } from 'react';
import { api } from '../api';

// Today's date in the user's own time zone, as YYYY-MM-DD
const today = () => new Date().toLocaleDateString('en-CA');

export default function BookingForm({ item, onClose, onBooked }) {
  const dialog = useRef(null);
  const [start, setStart] = useState(today());
  const [error, setError] = useState('');

  useEffect(() => { dialog.current.showModal?.(); }, []);

  async function submit(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api('/bookings', {
        method: 'POST',
        body: { ...form, equipment_id: item.id, quantity: Number(form.quantity) },
      });
      onBooked();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="booking-title">
      <form onSubmit={submit} data-testid="booking-form">
        <h2 id="booking-title">Book {item.name}</h2>
        <label>
          Quantity
          <input name="quantity" type="number" min="1" max={item.total_quantity} defaultValue="1" required />
        </label>
        <div className="row">
          <label>
            From
            <input name="start_date" type="date" min={today()} value={start}
              onChange={(e) => setStart(e.target.value)} required />
          </label>
          <label>To<input name="end_date" type="date" min={start} defaultValue={start} required /></label>
        </div>
        <label>Purpose<input name="purpose" maxLength={250} required /></label>
        {error && <p className="error" role="alert" data-testid="booking-error">{error}</p>}
        <div className="actions">
          <button type="submit" data-testid="booking-submit">Send request</button>
          <button type="button" className="secondary" onClick={onClose}>Close</button>
        </div>
      </form>
    </dialog>
  );
}
