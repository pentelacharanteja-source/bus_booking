export default function Button({ variant = '', children, ...p }) {
  return <button className={`btn ${variant}`} {...p}>{children}</button>;
}
