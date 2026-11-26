import { useState } from 'react';
import { Phone, Mail } from 'lucide-react';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import { isEmail, required } from '../utils/validators.js';

const FAQS = [['How do I cancel a ticket?', 'Open My Bookings and choose Cancel Booking on an upcoming journey.'], ['How do I download my ticket?', 'On the confirmation page or in My Bookings, use Download Ticket and save as PDF.'], ['Is payment real?', 'No. This demo only simulates payment.'], ['How many seats can I book?', 'Up to 6 seats in one booking.']];
export default function Help() {
  const [open, setOpen] = useState(0);
  const [f, setF] = useState({ name: '', email: '', message: '' });
  const [errs, setErrs] = useState({});
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (required(f.name)) er.name = 'Enter your name';
    if (!isEmail(f.email)) er.email = 'Enter a valid email address';
    if (required(f.message)) er.message = 'Write your message';
    setErrs(er);
    if (!Object.keys(er).length) { setSent(true); setF({ name: '', email: '', message: '' }); } // BACKEND: POST /contact
  };
  return (
    <div className="two">
      <div><h2>Frequently asked questions</h2>
        {FAQS.map(([q, a], i) => <div className="card faq" key={q}><button onClick={() => setOpen(open === i ? -1 : i)}>{q}</button>{open === i && <p>{a}</p>}</div>)}</div>
      <div><h2>Contact us</h2>
        <div className="card"><p><Phone size={14} /> 1800-123-4567 (daily, 7am to 11pm)</p><p><Mail size={14} /> support@ridemybus.test</p></div>
        <form className="card" onSubmit={submit} noValidate>
          <Input label="Name" value={f.name} error={errs.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <Input label="Email" value={f.email} error={errs.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <div className="field"><label>Message</label><textarea rows="4" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />{errs.message && <span className="err">{errs.message}</span>}</div>
          {sent && <p className="ok">Message sent. We will reply within one day.</p>}<br /><Button>Send message</Button></form></div>
    </div>
  );
}
