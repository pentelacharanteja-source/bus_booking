import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Download } from 'lucide-react';
import { useBooking } from '../context/BookingContext.jsx';
import Ticket from '../components/Ticket.jsx';

export default function BookingConfirmation() {
  const { id } = useParams();
  const b = useBooking().bookings.find((x) => x.id === id);
  if (!b) return <div className="empty"><h2>Booking not found</h2><Link to="/bookings">Go to My Bookings</Link></div>;
  return (
    <>
      <div className="card noprint" style={{ textAlign: 'center' }}><CheckCircle2 size={40} color="var(--ok)" /><h2>Booking successful</h2>
        <p>Your booking ID is <b>{b.id}</b>.</p>
        <div className="row" style={{ justifyContent: 'center' }}><button className="btn" onClick={() => window.print()}><Download size={16} /> Download Ticket</button><Link className="btn ghost" to="/">Go to Home</Link></div></div>
      <Ticket b={b} />
    </>
  );
}
