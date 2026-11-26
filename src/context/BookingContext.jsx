import { createContext, useContext } from 'react';
import useLocalStorage from '../hooks/useLocalStorage.js';
import { genId } from '../utils/format.js';

const BookingContext = createContext();
export const useBooking = () => useContext(BookingContext);
const EMPTY = { bus: null, seats: [], passengers: [], contact: {}, boarding: '', dropping: '' };

export function BookingProvider({ children }) {
  const [draft, setDraft] = useLocalStorage('draft', EMPTY);
  const [bookings, setBookings] = useLocalStorage('bookings', []); // BACKEND: use getUserBookings()
  const update = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const startDraft = (bus) => setDraft({ ...EMPTY, bus, boarding: bus.boardingPoints[0], dropping: bus.droppingPoints[0] });
  const total = draft.bus ? draft.seats.reduce((s, id) => s + (draft.bus.layout.flatMap((d) => d.rows.flat()).find((x) => x && x.id === id)?.price || 0), 0) : 0;

  // BACKEND: replace with createBooking() after processPayment() is verified by the server.
  const confirmBooking = () => {
    const b = { id: genId(), status: 'upcoming', createdAt: new Date().toISOString(), total, ...draft };
    setBookings([b, ...bookings]);
    setDraft(EMPTY);
    return b.id;
  };
  const cancelBooking = (id) => setBookings(bookings.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))); // BACKEND: cancelBooking()
  return <BookingContext.Provider value={{ draft, update, startDraft, total, bookings, confirmBooking, cancelBooking }}>{children}</BookingContext.Provider>;
}
