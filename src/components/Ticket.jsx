import { inr, fmtDate, fmtTime } from '../utils/format.js';
export default function Ticket({ b }) {
  return (
    <div className="card">
      <div className="row between"><h3>Ticket {b.id}</h3><span className="tag">{b.status}</span></div>
      <p><b>{b.bus.operator}</b> · {b.bus.type.label}</p>
      <p>{b.bus.from} to {b.bus.to} on {fmtDate(b.bus.date)}<br />Departs {fmtTime(b.bus.depMin)} · Arrives {fmtTime(b.bus.depMin + b.bus.duration)}</p>
      <p className="muted">Boarding: {b.boarding}<br />Dropping: {b.dropping}</p>
      <ul>{b.passengers.map((p) => <li key={p.seat}>Seat {p.seat}: {p.name}, {p.age}, {p.gender}</li>)}</ul>
      <h3>Total paid {inr(b.total)}</h3>
    </div>
  );
}
