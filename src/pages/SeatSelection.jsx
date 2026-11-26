import { Navigate, useNavigate } from 'react-router-dom';
import SeatLayout from '../components/SeatLayout.jsx';
import BookingSummary from '../components/BookingSummary.jsx';
import Button from '../components/Button.jsx';
import { useBooking } from '../context/BookingContext.jsx';

export default function SeatSelection() {
  const { draft, update, total } = useBooking();
  const nav = useNavigate();
  if (!draft.bus) return <Navigate to="/search" replace />;
  const toggle = (id) => update({ seats: draft.seats.includes(id) ? draft.seats.filter((s) => s !== id) : draft.seats.length < 6 ? [...draft.seats, id] : draft.seats });
  return (
    <div className="two">
      <div className="card"><h2>Select your seats</h2><p className="muted">You can select up to 6 seats.</p>
        <SeatLayout layout={draft.bus.layout} booked={draft.bus.booked} selected={draft.seats} onToggle={toggle} /></div>
      <div><BookingSummary bus={draft.bus} seats={draft.seats} total={total} />
        <Button disabled={!draft.seats.length} onClick={() => nav('/passengers')}>Continue</Button></div>
    </div>
  );
}
