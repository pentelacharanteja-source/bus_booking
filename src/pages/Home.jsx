import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Zap, Headphones, Tag, Star } from 'lucide-react';
import SearchForm from '../components/SearchForm.jsx';
import { POPULAR_ROUTES, POPULAR_DESTINATIONS } from '../data/routes.js';
import { OFFERS, REVIEWS } from '../data/offers.js';
import { today } from '../utils/format.js';

export default function Home() {
  const nav = useNavigate();
  const go = (from, to) => nav('/search?' + new URLSearchParams({ from, to, date: today() }));
  const why = [[ShieldCheck, 'Safe and verified', 'Operators are checked before listing.'], [Zap, 'Fast booking', 'From search to ticket in a few steps.'], [Headphones, 'Help when needed', 'Support available every day.'], [Tag, 'Clear prices', 'The total is shown before payment.']];
  return (
    <>
      <section className="hero"><h1>Your journey begins here</h1><p>Compare buses, pick your seat and book in minutes.</p><SearchForm /></section>
      <h2>Popular routes</h2>
      <div className="grid">{POPULAR_ROUTES.map(([a, b, p]) => <button key={a + b} className="card" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => go(a, b)}><b>{a} to {b}</b><br /><span className="muted">From ₹{p}</span></button>)}</div>
      <h2>Popular destinations</h2>
      <div className="grid">{POPULAR_DESTINATIONS.map(([c, d]) => <button key={c} className="card" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => go('Bengaluru', c)}><b>{c}</b><br /><span className="muted">{d}</span></button>)}</div>
      <div className="row between"><h2>Special offers</h2><Link to="/offers">See all offers</Link></div>
      <div className="grid">{OFFERS.slice(0, 3).map((o) => <div className="card" key={o.code}><b>{o.title}</b><p>{o.detail}</p><span className="tag">{o.code}</span></div>)}</div>
      <h2>Why choose Ride My Bus?</h2>
      <div className="grid">{why.map(([I, t, d]) => <div className="card" key={t}><I color="var(--wine)" /><h3>{t}</h3><p className="muted">{d}</p></div>)}</div>
      <h2>Customer reviews</h2>
      <div className="grid">{REVIEWS.map((r) => <div className="card" key={r.name}><p>{[...Array(r.stars)].map((_, i) => <Star key={i} size={14} fill="var(--rose)" />)}</p><p>{r.text}</p><b>{r.name}</b></div>)}</div>
    </>
  );
}
