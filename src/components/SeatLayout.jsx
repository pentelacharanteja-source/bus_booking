export default function SeatLayout({ layout, booked, selected, onToggle }) {
  return (
    <div>
      <div className="legend">
        <span><i style={{ background: 'var(--available)' }} />Available</span><span><i style={{ background: 'var(--wine)' }} />Selected</span><span><i style={{ background: 'var(--booked)' }} />Booked</span>
      </div>
      {layout.map((deck) => (
        <div className="deck" key={deck.name}>
          {layout.length > 1 && <b>{deck.name} deck</b>}
          {deck.rows.map((row, i) => (
            <div className="srow" key={i}>
              {row.map((s, j) => s ? (
                <button key={s.id} disabled={booked.includes(s.id)} aria-pressed={selected.includes(s.id)} title={`₹${s.price}`}
                  className={`seat ${deck.sleeper ? 'sleeper' : ''} ${booked.includes(s.id) ? 'booked' : selected.includes(s.id) ? 'selected' : ''}`}
                  onClick={() => onToggle(s.id)}>{s.id}</button>
              ) : <span className="aisle" key={j} />)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
