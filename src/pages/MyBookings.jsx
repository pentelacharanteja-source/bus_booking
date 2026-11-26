import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBooking } from '../context/BookingContext.jsx';
import Ticket from '../components/Ticket.jsx';
import { today } from '../utils/format.js';

export default function MyBookings() {
  const { bookings, cancelBooking } = useBooking();
  const [tab, setTab] = useState('upcoming');
  const [open, setOpen] = useState(null);
  const kind = (b) => (b.status === 'cancelled' ? 'cancelled' : b.bus.date < today() ? 'completed' : 'upcoming');
  const list = bookings.filter((b) => kind(b) === tab);
  return (
    <>
      <h2>My bookings</h2>
      <div className="tabs">{['upcoming', 'completed', 'cancelled'].map((t) => <button key={t} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)} ({bookings.filter((b) => kind(b) === t).length})</button>)}</div>
      {!list.length && <div className="empty"><h3>No {tab} bookings</h3>{tab === 'upcoming' && <Link to="/">Search buses</Link>}</div>}
      {list.map((b) => (
        <div key={b.id}>
          <div className="card row between"><div><b>{b.id}</b> · {b.bus.from} to {b.bus.to}<br /><span className="muted">{b.bus.date} · Seats {b.seats.join(', ')}</span></div>
            <div className="row"><button className="btn ghost" onClick={() => setOpen(open === b.id ? null : b.id)}>{open === b.id ? 'Hide Ticket' : 'View Ticket'}</button>
              {kind(b) === 'upcoming' && <button className="btn danger" onClick={() => confirm('Cancel this booking?') && cancelBooking(b.id)}>Cancel Booking</button>}</div></div>
          {open === b.id && <Ticket b={b} />}
        </div>
      ))}
    </>
  );
}
