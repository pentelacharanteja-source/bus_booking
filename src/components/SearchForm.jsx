import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Search } from 'lucide-react';
import Input from './Input.jsx';
import Button from './Button.jsx';
import { CITIES } from '../data/routes.js';
import { today } from '../utils/format.js';

export default function SearchForm({ initial = {} }) {
  const [f, setF] = useState({ from: initial.from || '', to: initial.to || '', date: initial.date || today() });
  const [err, setErr] = useState('');
  const nav = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (!f.from || !f.to || !f.date) return setErr('Enter a source, destination and journey date');
    if (f.from.toLowerCase() === f.to.toLowerCase()) return setErr('Source and destination must be different');
    nav('/search?' + new URLSearchParams(f));
  };
  return (
    <form className="search" onSubmit={submit}>
      <datalist id="cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
      <Input label="From" list="cities" value={f.from} onChange={set('from')} placeholder="Leaving from" />
      <button type="button" className="swap" aria-label="Swap locations" onClick={() => setF({ ...f, from: f.to, to: f.from })}><ArrowLeftRight size={16} /></button>
      <Input label="To" list="cities" value={f.to} onChange={set('to')} placeholder="Going to" />
      <Input label="Journey date" type="date" min={today()} value={f.date} onChange={set('date')} />
      <Button><Search size={16} /> Search Buses</Button>
      {err && <p className="err" style={{ width: '100%' }}>{err}</p>}
    </form>
  );
}
