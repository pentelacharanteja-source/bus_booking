import { inr, fmtDate, fmtTime } from '../utils/format.js';
export default function BookingSummary({ bus, seats, total, boarding, dropping }) {
  return (
    <aside className="card">
      <h3>Booking summary</h3>
      <p><b>{bus.operator}</b> · {bus.type.label}</p>
      <p>{bus.from} to {bus.to}<br />{fmtDate(bus.date)}, {fmtTime(bus.depMin)}</p>
      {boarding && <p className="muted">Boarding: {boarding}<br />Dropping: {dropping}</p>}
      <p>Seats: <b>{seats.length ? seats.join(', ') : 'None selected'}</b></p>
      <h3>Total {inr(total)}</h3>
    </aside>
  );
}
