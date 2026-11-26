import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import BookingSummary from '../components/BookingSummary.jsx';
import { useBooking } from '../context/BookingContext.jsx';

const METHODS = ['UPI', 'Debit Card', 'Credit Card', 'Net Banking'];
const BANKS = ['Select bank', 'HDFC Bank', 'SBI', 'ICICI Bank', 'Axis Bank'];

export default function Payment() {
  const { draft, total, confirmBooking } = useBooking();
  const nav = useNavigate();
  const [method, setMethod] = useState('UPI');
  const [f, setF] = useState({ upi: '', card: '', expiry: '', cvv: '', bank: BANKS[0] });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (!draft.bus || !draft.passengers.length) return <Navigate to="/search" replace />;

  const validate = () => {
    if (method === 'UPI') return /^[\w.-]+@[\w]+$/.test(f.upi) ? '' : 'Enter a valid UPI ID, for example name@bank';
    if (method === 'Net Banking') return f.bank === BANKS[0] ? 'Select a bank' : '';
    if (!/^\d{16}$/.test(f.card.replace(/\s/g, ''))) return 'Card number must be 16 digits';
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.expiry)) return 'Expiry must be MM/YY';
    return /^\d{3}$/.test(f.cvv) ? '' : 'CVV must be 3 digits';
  };
  // DEMO ONLY: no real payment happens. BACKEND: call processPayment(), wait for server-verified success, then createBooking().
  const pay = (e) => {
    e.preventDefault();
    const m = validate();
    setErr(m);
    if (m) return;
    setBusy(true);
    setTimeout(() => nav('/confirmation/' + confirmBooking(), { replace: true }), 1200);
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="two" onSubmit={pay} noValidate>
      <div className="card"><h2>Payment</h2><p className="muted">Demo only. No real payment is taken.</p>
        <div className="tabs">{METHODS.map((m) => <button type="button" key={m} className={m === method ? 'on' : ''} onClick={() => { setMethod(m); setErr(''); }}>{m}</button>)}</div>
        {method === 'UPI' && <Input label="UPI ID" value={f.upi} onChange={set('upi')} placeholder="name@bank" />}
        {method === 'Net Banking' && <Input label="Bank" options={BANKS} value={f.bank} onChange={set('bank')} />}
        {method.includes('Card') && <div className="row"><Input label="Card number" value={f.card} onChange={set('card')} inputMode="numeric" /><Input label="Expiry (MM/YY)" value={f.expiry} onChange={set('expiry')} /><Input label="CVV" type="password" value={f.cvv} onChange={set('cvv')} /></div>}
        {err && <p className="err">{err}</p>}</div>
      <div><BookingSummary bus={draft.bus} seats={draft.seats} total={total} boarding={draft.boarding} dropping={draft.dropping} /><Button disabled={busy}>{busy ? 'Processing…' : 'Pay Now'}</Button></div>
    </form>
  );
}
