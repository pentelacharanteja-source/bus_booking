import { useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import SearchForm from '../components/SearchForm.jsx';
import FilterPanel, { bucketMatch } from '../components/FilterPanel.jsx';
import BusCard from '../components/BusCard.jsx';
import { getBuses } from '../data/buses.js';
import { useBooking } from '../context/BookingContext.jsx';
import { fmtDate } from '../utils/format.js';

const SORTS = { price: (a, b) => a.price - b.price, rating: (a, b) => b.rating - a.rating, departure: (a, b) => a.depMin - b.depMin };

export default function SearchResults() {
  const [q] = useSearchParams();
  const { from, to, date } = Object.fromEntries(q);
  const nav = useNavigate();
  const { startDraft } = useBooking();
  const [sort, setSort] = useState('departure');
  const buses = useMemo(() => (from && to && date ? getBuses(from, to, date) : []), [from, to, date]); // BACKEND: searchBuses()
  const maxPrice = Math.max(500, ...buses.map((b) => b.price));
  const [filters, setFilters] = useState({ ac: '', kind: '', dep: '', arr: '', price: 5000, ops: [] });
  const shown = buses.filter((b) => (!filters.ac || b.type.ac === (filters.ac === 'AC')) && (!filters.kind || b.type.kind === filters.kind)
    && bucketMatch(filters.dep, b.depMin) && bucketMatch(filters.arr, (b.depMin + b.duration) % 1440)
    && b.price <= Math.max(filters.price, 0) && (!filters.ops.length || filters.ops.includes(b.operator))).sort(SORTS[sort]);
  const view = (bus) => { startDraft(bus); nav('/seats'); };

  return (
    <>
      <SearchForm initial={{ from, to, date }} />
      {!buses.length ? <div className="empty"><h2>Search for a route</h2><p className="muted">Enter a source, destination and date above to see buses.</p></div> : (
        <div className="layout" style={{ marginTop: 16 }}>
          <FilterPanel filters={{ ...filters, price: Math.min(filters.price, maxPrice) }} setFilters={setFilters} operators={[...new Set(buses.map((b) => b.operator))]} maxPrice={maxPrice} />
          <section>
            <div className="row between"><h2>{from} to {to} · {fmtDate(date)} ({shown.length} buses)</h2>
              <select style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="departure">Earliest departure</option><option value="price">Lowest price</option><option value="rating">Highest rated</option></select></div>
            {shown.length ? shown.map((b) => <BusCard key={b.id} bus={b} onView={view} />) : <div className="empty"><h3>No buses match your filters</h3><p className="muted">Try clearing some filters.</p></div>}
          </section>
        </div>
      )}
    </>
  );
}
