export default function Input({ label, error, options, ...p }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      {options ? <select {...p}>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select> : <input {...p} />}
      {error && <span className="err">{error}</span>}
    </div>
  );
}
