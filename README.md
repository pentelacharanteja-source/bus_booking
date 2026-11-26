# Ride My Bus – Bus Booking Frontend
React + Vite. Frontend only: mock data, Context state, LocalStorage persistence.
## Run
    npm install
    npm run dev
Demo login: `demo@bus.test` / `Password@123` (or register a new account).
## Flow
Home → Search → Seats → Passengers → Payment (simulated) → Confirmation → My Bookings.
## Connecting a backend later
1. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL`.
2. Implement the calls in `src/services/api.js` (each has a `BACKEND:` comment).
3. Replace the mock logic marked `BACKEND:` in `context/` and `pages/` with those service calls.
Mock data lives in `src/data/`; seat layouts in `src/utils/seatLayout.js`. The ticket download uses the browser's Print → Save as PDF.
