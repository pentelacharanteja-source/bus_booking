
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Search, MapPin, LoaderCircle } from 'lucide-react';
import Input from './Input.jsx';
import Button from './Button.jsx';
import { CITIES } from '../data/routes.js';
import { today } from '../utils/format.js';

const CITY_ALIASES = {
  bangalore: 'Bengaluru',
  mysore: 'Mysuru',
  mangalore: 'Mangaluru',
  hubli: 'Hubballi',
  tiruchirappalli: 'Trichy',
  trivandrum: 'Thiruvananthapuram',
  calicut: 'Kozhikode',
  'new delhi': 'Delhi',
  cochin: 'Kochi',
  vizag: 'Visakhapatnam',
  panaji: 'Goa',
};

const normalizeCity = (name) => {
  const trimmed = name.trim();
  const lower = trimmed.toLowerCase();
  return (
    CITY_ALIASES[lower] ||
    CITIES.find((city) => city.toLowerCase() === lower) ||
    trimmed
  );
};

export default function SearchForm({ initial = {} }) {
  const [f, setF] = useState({
    from: initial.from || '',
    to: initial.to || '',
    date: initial.date || today()
  });

  const [err, setErr] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');

  const nav = useNavigate();

  const set = (k) => (e) =>
    setF({ ...f, [k]: e.target.value });

  const useCurrentLocation = () => {
    setErr('');
    setLocationMessage('');

    if (!navigator.geolocation) {
      setErr('Your browser does not support location detection.');
      return;
    }

    setLocationLoading(true);
    setLocationMessage('Detecting your location...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`
          );

          if (!response.ok) {
            throw new Error('Could not find your city.');
          }

          const result = await response.json();
          const address = result.address || {};

          const detectedCity =
            address.city ||
            address.town ||
            address.village ||
            address.municipality ||
            address.county ||
            address.state_district;

          if (!detectedCity) {
            throw new Error('Could not identify your city. Please enter it manually.');
          }

          const normalized = normalizeCity(detectedCity);
          const matchedCity = CITIES.find(
            (city) => city.toLowerCase() === normalized.toLowerCase()
          );

          if (!matchedCity) {
            setLocationMessage(
              `Detected ${detectedCity}, but it is not in our bus city list. Please select your city manually.`
            );
            return;
          }

          setF((previous) => ({
            ...previous,
            from: matchedCity
          }));

          setLocationMessage(`Current location set to ${matchedCity}.`);
        } catch (error) {
          setErr(error.message || 'Unable to detect your city.');
          setLocationMessage('');
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        setLocationLoading(false);
        setLocationMessage('');

        if (error.code === 1) {
          setErr('Location permission denied. Please allow location access in your browser.');
        } else if (error.code === 2) {
          setErr('Your location is currently unavailable. Try again.');
        } else {
          setErr('Location request timed out. Please try again.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000
      }
    );
  };

  const submit = (e) => {
    e.preventDefault();
    setErr('');

    const from = normalizeCity(f.from);
    const to = normalizeCity(f.to);

    if (!from || !to || !f.date) {
      return setErr('Enter a source, destination and journey date');
    }

    if (from.toLowerCase() === to.toLowerCase()) {
      return setErr('Source and destination must be different');
    }

    nav('/search?' + new URLSearchParams({ from, to, date: f.date }));
  };

  return (
    <form className="search" onSubmit={submit}>
      <datalist id="cities">
        {CITIES.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      <div style={{ width: '100%' }}>
        <Input
          label="From"
          list="cities"
          autoComplete="off"
          value={f.from}
          onChange={set('from')}
          placeholder="Leaving from"
        />

        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={locationLoading}
          style={{
            marginTop: 8,
            background: 'transparent',
            border: 'none',
            color: 'inherit',
            cursor: locationLoading ? 'wait' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: 4
          }}
        >
          {locationLoading
            ? <LoaderCircle size={16} />
            : <MapPin size={16} />}
          {locationLoading ? 'Detecting...' : 'Use Current Location'}
        </button>

        {locationMessage && (
          <p className="muted" style={{ marginTop: 5 }}>
            {locationMessage}
          </p>
        )}
      </div>

      <button
        type="button"
        className="swap"
        aria-label="Swap locations"
        onClick={() =>
          setF({ ...f, from: f.to, to: f.from })
        }
      >
        <ArrowLeftRight size={16} />
      </button>

      <Input
        label="To"
        list="cities"
        autoComplete="off"
        value={f.to}
        onChange={set('to')}
        placeholder="Going to"
      />

      <Input
        label="Journey date"
        type="date"
        min={today()}
        value={f.date}
        onChange={set('date')}
      />

      <Button>
        <Search size={16} /> Search Buses
      </Button>

      {err && (
        <p className="err" style={{ width: '100%' }}>
          {err}
        </p>
      )}
    </form>
  );
}
