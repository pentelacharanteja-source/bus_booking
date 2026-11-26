// MOCK DATA. BACKEND: replace getBuses with services/api.js searchBuses().
import { buildLayout, allSeats } from '../utils/seatLayout.js';

const OPERATORS = ['Rose Travels', 'Wine Express', 'Orange Lines', 'Blue Horizon', 'Sunrise Volvo', 'Metro Coaches'];
const TYPES = [
  { label: 'AC Sleeper', ac: true, kind: 'Sleeper' }, { label: 'Non-AC Sleeper', ac: false, kind: 'Sleeper' },
  { label: 'AC Seater', ac: true, kind: 'Seater' }, { label: 'Non-AC Seater', ac: false, kind: 'Seater' },
  { label: 'Volvo AC Seater', ac: true, kind: 'Seater' }, { label: 'Volvo Multi-Axle AC Sleeper', ac: true, kind: 'Sleeper' },
];
const AMENITIES = ['WiFi', 'Charging point', 'Water bottle', 'Blanket', 'Reading light'];
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const rng = (seed) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

export function getBuses(from, to, date) {
  const r = rng(hash(from + to + date));
  const distance = 250 + (hash([from, to].sort().join()) % 800);
  return Array.from({ length: 8 }, (_, i) => {
    const type = TYPES[Math.floor(r() * TYPES.length)];
    const dep = 18 * 60 + Math.floor(r() * 12) * 60 - (i % 3 === 0 ? 600 : 0) + (i % 2) * 30;
    const duration = Math.round((distance / (50 + r() * 15)) * 60 / 5) * 5;
    const price = Math.round((distance * (type.ac ? 1.4 : 0.9) * (type.kind === 'Sleeper' ? 1.15 : 1) + r() * 150) / 10) * 10;
    const layout = buildLayout(type.kind, price);
    const booked = allSeats(layout).filter(() => r() < 0.3).map((s) => s.id);
    return {
      id: `${from}-${to}-${date}-${i}`, operator: OPERATORS[Math.floor(r() * OPERATORS.length)], type, from, to, date,
      depMin: ((dep % 1440) + 1440) % 1440, duration, price, rating: +(3.4 + r() * 1.5).toFixed(1),
      amenities: AMENITIES.filter(() => r() < 0.6), booked, layout,
      boardingPoints: [`${from} Central Bus Stand`, `${from} Railway Station`, `${from} Ring Road Junction`],
      droppingPoints: [`${to} Central Bus Stand`, `${to} Railway Station`, `${to} Highway Stop`],
    };
  });
}
