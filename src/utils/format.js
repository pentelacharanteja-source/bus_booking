export const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
export const fmtTime = (mins) => { const m = ((mins % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
export const fmtDuration = (mins) => `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
export const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const today = () => new Date().toISOString().slice(0, 10);
export const genId = (p = 'BK') => p + Math.random().toString(36).slice(2, 8).toUpperCase();
