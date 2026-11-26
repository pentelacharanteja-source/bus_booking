import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import BookingSummary from '../components/BookingSummary.jsx';
import { useBooking } from '../context/BookingContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { isEmail, isMobile, required } from '../utils/validators.js';

export default function PassengerDetails() {
  const { draft, update, total } = useBooking();
  const { user } = useAuth();
  const nav = useNavigate();
  const [pax, setPax] = useState(draft.passengers.length === draft.seats.length ? draft.passengers : draft.seats.map((seat) => ({ seat, name: '', age: '', gender: 'Female' })));
  const [contact, setContact] = useState({ email: draft.contact.email || user.email, mobile: draft.contact.mobile || user.mobile || '' });
  const [boarding, setBoarding] = useState(draft.boarding);
  const [dropping, setDropping] = useState(draft.dropping);
  const [errs, setErrs] = useState({});
  if (!draft.bus || !draft.seats.length) return <Navigate to="/search" replace />;

  const setP = (i, k, v) => setPax(pax.map((p, x) => (x === i ? { ...p, [k]: v } : p)));
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    pax.forEach((p, i) => {
      if (required(p.name)) er[`n${i}`] = 'Enter the passenger name';
      if (!(p.age >= 1 && p.age <= 120)) er[`a${i}`] = 'Age must be 1 to 120';
    });
    if (!isEmail(contact.email)) er.email = 'Enter a valid email address';
    if (!isMobile(contact.mobile)) er.mobile = 'Enter a valid 10-digit mobile number';
    setErrs(er);
    if (Object.keys(er).length) return;
    update({ passengers: pax, contact, boarding, dropping });
    nav('/payment');
  };
  return (
    <form className="two" onSubmit={submit} noValidate>
      <div>
        {pax.map((p, i) => (
          <div className="card" key={p.seat}><h3>Passenger {i + 1} · Seat {p.seat}</h3>
            <div className="row">
              <Input label="Full name" value={p.name} error={errs[`n${i}`]} onChange={(e) => setP(i, 'name', e.target.value)} />
              <Input label="Age" type="number" value={p.age} error={errs[`a${i}`]} onChange={(e) => setP(i, 'age', e.target.value)} />
              <Input label="Gender" options={['Female', 'Male', 'Other']} value={p.gender} onChange={(e) => setP(i, 'gender', e.target.value)} />
            </div></div>
        ))}
        <div className="card"><h3>Contact and journey points</h3>
          <div className="row"><Input label="Email" type="email" value={contact.email} error={errs.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
            <Input label="Mobile number" value={contact.mobile} error={errs.mobile} onChange={(e) => setContact({ ...contact, mobile: e.target.value })} /></div>
          <div className="row" style={{ marginTop: 12 }}><Input label="Boarding point" options={draft.bus.boardingPoints} value={boarding} onChange={(e) => setBoarding(e.target.value)} />
            <Input label="Dropping point" options={draft.bus.droppingPoints} value={dropping} onChange={(e) => setDropping(e.target.value)} /></div></div>
      </div>
      <div><BookingSummary bus={draft.bus} seats={draft.seats} total={total} boarding={boarding} dropping={dropping} /><Button>Continue to Payment</Button></div>
    </form>
  );
}
