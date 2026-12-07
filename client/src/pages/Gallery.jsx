import { useEffect, useState } from 'react';
import { api } from '../api.js';
import CharacterCard from '../components/CharacterCard.jsx';

const TYPES = [
  ['', 'All'],
  ['game', 'Game'],
  ['animated', 'Animated'],
];

export default function Gallery() {
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    // Wait briefly after typing so we do not ask the server on every key press.
    const timer = setTimeout(() => {
      api
        .list({ type, search: search.trim(), sort })
        .then((data) => {
          if (cancelled) return;
          setItems(data);
          setError('');
        })
        .catch((e) => !cancelled && setError(e.message))
        .finally(() => !cancelled && setLoading(false));
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [type, search, sort]);

  function reset() {
    setType('');
    setSearch('');
  }

  return (
    <section aria-labelledby="gallery-title">
      <h1 id="gallery-title" className="page-title">
        The gallery
      </h1>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter by type">
          {TYPES.map(([value, label]) => (
            <button
              key={label}
              type="button"
              className="chip"
              aria-pressed={type === value}
              onClick={() => setType(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="input"
          placeholder="Search by name or world"
          aria-label="Search characters"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input" aria-label="Sort characters" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="name">Name A to Z</option>
        </select>
      </div>

      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}

      {!error && loading && items.length === 0 && <p className="muted">Lighting the candles…</p>}

      {!error && !loading && items.length === 0 && (
        <div className="empty">
          <p>No one answers to that. Clear the search or pick another type.</p>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            Clear filters
          </button>
        </div>
      )}

      {items.length > 0 && (
        <>
          <p className="muted result-count" aria-live="polite">
            {items.length} {items.length === 1 ? 'character' : 'characters'}
          </p>
          <div className="grid">
            {items.map((c) => (
              <CharacterCard key={c._id} character={c} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
