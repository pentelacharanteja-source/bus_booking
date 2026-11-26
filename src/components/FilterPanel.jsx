const BUCKETS = ['', 'Early morning (0-6)', 'Morning (6-12)', 'Afternoon (12-18)', 'Evening (18-24)'];
export const bucketMatch = (b, min) => !b || { 1: [0, 360], 2: [360, 720], 3: [720, 1080], 4: [1080, 1440] }[BUCKETS.indexOf(b)].every((_, i, a) => min >= a[0] && min < a[1]);

export default function FilterPanel({ filters, setFilters, operators, maxPrice }) {
  const set = (k, v) => setFilters({ ...filters, [k]: v });
  const toggleOp = (o) => set('ops', filters.ops.includes(o) ? filters.ops.filter((x) => x !== o) : [...filters.ops, o]);
  const sel = (k, opts) => <select value={filters[k]} onChange={(e) => set(k, e.target.value)}>{opts.map((o) => <option key={o} value={o}>{o || 'Any'}</option>)}</select>;
  return (
    <aside className="card">
      <h3>Filters</h3>
      <p className="muted">Air conditioning</p>{sel('ac', ['', 'AC', 'Non-AC'])}
      <p className="muted">Seat type</p>{sel('kind', ['', 'Sleeper', 'Seater'])}
      <p className="muted">Departure time</p>{sel('dep', BUCKETS)}
      <p className="muted">Arrival time</p>{sel('arr', BUCKETS)}
      <p className="muted">Max price: ₹{filters.price}</p>
      <input type="range" min="200" max={maxPrice} step="50" value={filters.price} onChange={(e) => set('price', +e.target.value)} />
      <p className="muted">Operators</p>
      {operators.map((o) => <label key={o} style={{ display: 'block' }}><input type="checkbox" style={{ width: 'auto' }} checked={filters.ops.includes(o)} onChange={() => toggleOp(o)} /> {o}</label>)}
      <button className="btn ghost" style={{ marginTop: 12 }} onClick={() => setFilters({ ac: '', kind: '', dep: '', arr: '', price: maxPrice, ops: [] })}>Clear filters</button>
    </aside>
  );
}
