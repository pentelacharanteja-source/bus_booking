
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../supabaseClient.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function DriverDashboard() {
    const { user } = useAuth();

    const [trips, setTrips] = useState([]);
    const [selectedTrip, setSelectedTrip] = useState('');
    const [active, setActive] = useState(false);
    const [message, setMessage] = useState('Loading your assigned trips...');
    const watchId = useRef(null);

    useEffect(() => {
        loadTrips();

        return () => {
            if (watchId.current !== null) {
                navigator.geolocation.clearWatch(watchId.current);
            }
        };
    }, []);

    async function loadTrips() {
        const { data, error } = await supabase
            .from('trips')
            .select(`
        id,
        departure_at,
        arrival_at,
        price,
        status,
        buses ( bus_name, registration_number ),
        routes ( origin, destination )
      `)
            .eq('driver_id', user.id)
            .eq('status', 'scheduled');

        if (error) {
            setMessage(error.message);
            return;
        }

        setTrips(data || []);
        setMessage(
            data?.length
                ? 'Select your assigned trip to begin.'
                : 'No trips are assigned to your account yet.'
        );
    }

    function startTrip() {
        if (!selectedTrip) {
            setMessage('Please select an assigned trip.');
            return;
        }

        if (!navigator.geolocation) {
            setMessage('GPS is not supported by this browser.');
            return;
        }

        setMessage('Requesting GPS permission...');

        watchId.current = navigator.geolocation.watchPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;

                const { error } = await supabase
                    .from('bus_locations')
                    .upsert({
                        trip_id: selectedTrip,
                        latitude,
                        longitude,
                        updated_at: new Date().toISOString()
                    }, { onConflict: 'trip_id' });

                if (error) {
                    setMessage('Location update failed: ' + error.message);
                    return;
                }

                setActive(true);
                setMessage(
                    `GPS active. Last location: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
                );
            },
            (error) => {
                setMessage('GPS error: ' + error.message);
                stopTrip();
            },
            {
                enableHighAccuracy: true,
                maximumAge: 5000,
                timeout: 15000
            }
        );
    }

    function stopTrip() {
        if (watchId.current !== null) {
            navigator.geolocation.clearWatch(watchId.current);
            watchId.current = null;
        }

        setActive(false);
        setMessage('Location sharing stopped.');
    }

    const trip = trips.find((item) => item.id === selectedTrip);

    return (
        <div className="card" style={{ maxWidth: 650, margin: '30px auto', padding: 24 }}>
            <h2>Driver Dashboard</h2>
            <p className="muted">
                Manage your assigned bus trip and share your GPS location.
            </p>

            <label>Select Assigned Trip</label>

            <select
                value={selectedTrip}
                onChange={(e) => setSelectedTrip(e.target.value)}
                disabled={active}
                style={{ width: '100%', margin: '12px 0 20px', padding: 12 }}
            >
                <option value="">Choose your trip</option>

                {trips.map((item) => (
                    <option key={item.id} value={item.id}>
                        {item.routes?.origin} to {item.routes?.destination}
                        {' - '}
                        {item.buses?.bus_name}
                    </option>
                ))}
            </select>

            {trip && (
                <div className="card" style={{ marginBottom: 20 }}>
                    <h3>{trip.buses?.bus_name}</h3>
                    <p>
                        {trip.routes?.origin} to {trip.routes?.destination}
                    </p>
                    <p className="muted">
                        Registration: {trip.buses?.registration_number}
                    </p>
                </div>
            )}

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button
                    className="btn"
                    onClick={startTrip}
                    disabled={active || !selectedTrip}
                >
                    Start Trip
                </button>

                <button
                    className="btn"
                    onClick={stopTrip}
                    disabled={!active}
                >
                    Stop Trip
                </button>
            </div>

            <p style={{ marginTop: 20 }} className="muted">
                Status: {message}
            </p>
        </div>
    );
}
