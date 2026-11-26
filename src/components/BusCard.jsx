import { Star, Armchair } from 'lucide-react';
import { inr, fmtTime, fmtDuration } from '../utils/format.js';
import Button from './Button.jsx';

export default function BusCard({ bus, onView }) {
  const left = bus.layout.flatMap((d) => d.rows.flat()).filter((s) => s && !bus.booked.includes(s.id)).length;
  return (
    <div className="card bus">
      <div><h3>{bus.operator}</h3><span className="tag">{bus.type.label}</span><br />
        <span className="tag"><Star size={12} /> {bus.rating}</span>{bus.amenities.slice(0, 3).map((a) => <span className="tag" key={a}>{a}</span>)}</div>
      <div><b>{fmtTime(bus.depMin)}</b> to <b>{fmtTime(bus.depMin + bus.duration)}</b><br /><span className="muted">{fmtDuration(bus.duration)}</span>
        <p className="muted" style={{ margin: '4px 0 0' }}>{bus.boardingPoints[0]} to {bus.droppingPoints[0]}</p></div>
      <div><b>{inr(bus.price)}</b><br /><span className="muted"><Armchair size={14} /> {left} seats left</span></div>
      <Button onClick={() => onView(bus)} disabled={!left}>{left ? 'View Seats' : 'Sold out'}</Button>
    </div>
  );
}
