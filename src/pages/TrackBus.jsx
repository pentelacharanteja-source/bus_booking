import { useState } from 'react';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import { useBooking } from '../context/BookingContext.jsx';
import { fmtTime } from '../utils/format.js';

// MOCK tracking. BACKEND: replace with a live status endpoint.
const STOPS = ['Origin', 'Checkpoint 1', 'Checkpoint 2', 'Checkpoint 3', 'Destination'];
export default function TrackBus() {
  const { bookings } = useBooking();
  const [id, setId] = useState('');
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const track = (e) => {
    e.preventDefault();
    const q = id.trim().toUpperCase();
    if (!q) return setErr('Enter a booking ID or bus number');
    setErr('');
    const b = bookings.find((x) => x.id === q);
    const h = [...q].reduce((a, c) => a + c.charCodeAt(0), 0);
    setRes({ label: b ? `${b.bus.from} to ${b.bus.to} (${b.bus.operator})` : `Bus ${q}`, progress: 20 + (h % 7) * 10, delay: h % 3 === 0 ? 0 : (h % 25), eta: (b ? b.bus.depMin + b.bus.duration : 6 * 60 + (h % 300)) });
  };
  const stop = res ? Math.min(4, Math.floor(res.progress / 25)) : 0;
  return (
    <>
      <h2>Track your bus</h2>
      <form className="card row" onSubmit={track}><Input label="Booking ID or bus number" value={id} onChange={(e) => setId(e.target.value)} error={err} /><Button>Track</Button></form>
      {res && <div className="card"><h3>{res.label}</h3><div className="bar"><i style={{ width: res.progress + '%' }} /></div>
        <p>Last passed: <b>{STOPS[stop]}</b> · Next: <b>{STOPS[Math.min(4, stop + 1)]}</b></p>
        <p>Estimated arrival {fmtTime(res.eta + res.delay)} {res.delay ? <span className="err">({res.delay} min late)</span> : <span className="ok">(on time)</span>}</p>
        <p className="muted">Demo data. Real GPS tracking is not implemented.</p></div>}
    </>
  );
}
