import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useFavorites } from '../favorites.jsx';
import CharacterCard from '../components/CharacterCard.jsx';

export default function Favorites() {
  const { ids } = useFavorites();
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .list({ sort: 'name' })
      .then(setAll)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const kept = all.filter((c) => ids.includes(c._id));

  return (
    <section aria-labelledby="kept-title">
      <h1 id="kept-title" className="page-title">
        Kept
      </h1>

      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      {loading && !error && <p className="muted">Lighting the candles…</p>}

      {!loading && !error && kept.length === 0 && (
        <div className="empty">
          <p>Nothing kept yet. Press Keep on any character and they will wait for you here.</p>
          <Link to="/gallery" className="btn btn-primary">
            Browse the gallery
          </Link>
        </div>
      )}

      {kept.length > 0 && (
        <div className="grid">
          {kept.map((c) => (
            <CharacterCard key={c._id} character={c} />
          ))}
        </div>
      )}
    </section>
  );
}
