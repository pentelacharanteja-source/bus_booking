import { useState } from 'react';
import { Copy } from 'lucide-react';
import { OFFERS } from '../data/offers.js';
export default function Offers() {
  const [copied, setCopied] = useState('');
  const copy = (c) => { navigator.clipboard?.writeText(c); setCopied(c); };
  return (
    <>
      <h2>Offers and coupons</h2>
      <div className="grid">{OFFERS.map((o) => <div className="card" key={o.code}><h3>{o.title}</h3><p>{o.detail}</p>
        <button className="btn ghost" onClick={() => copy(o.code)}><Copy size={14} /> {copied === o.code ? 'Copied' : o.code}</button></div>)}</div>
      <p className="muted">Coupons are shown for demonstration and are not applied at payment yet.</p>
    </>
  );
}
