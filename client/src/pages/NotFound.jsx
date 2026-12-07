import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="empty">
      <h1 className="page-title">Nothing lives here</h1>
      <p>This path leads nowhere. Head back to somewhere with a candle.</p>
      <Link to="/" className="btn btn-primary">
        Go home
      </Link>
    </div>
  );
}
