import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import CharacterCard from '../components/CharacterCard.jsx';

export default function Home() {
  const navigate = useNavigate();
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');
  const [summoning, setSummoning] = useState(false);

  useEffect(() => {
    api
      .list({ sort: 'newest' })
      .then((all) => setRecent(all.slice(0, 4)))
      .catch((e) => setError(e.message));
  }, []);

  async function summon() {
    setSummoning(true);
    setError('');
    try {
      const pick = await api.random();
      navigate(`/character/${pick._id}`);
    } catch (e) {
      setError(e.message);
      setSummoning(false);
    }
  }

  return (
    <>
      <section className="hero">
        <svg className="hero-ring" viewBox="0 0 400 400" aria-hidden="true">
          <circle cx="200" cy="200" r="190" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="200" cy="200" r="160" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 9" />
          <circle cx="200" cy="200" r="120" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M200 20 L214 200 L200 380 L186 200 Z" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M20 200 L200 186 L380 200 L200 214 Z" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        <h1>Realm of Shadows</h1>
        <p className="hero-lead">
          Warriors, witches and wanderers from games and animation, kept here in the dark.
        </p>
        <div className="hero-actions">
          <Link to="/gallery" className="btn btn-primary">
            Enter the gallery
          </Link>
          <button type="button" className="btn btn-ghost" onClick={summon} disabled={summoning}>
            {summoning ? 'Summoning…' : 'Summon a character'}
          </button>
        </div>
        {error && (
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        )}
      </section>

      {recent.length > 0 && (
        <section className="section" aria-labelledby="recent-title">
          <div className="section-head">
            <h2 id="recent-title">Newly summoned</h2>
            <Link to="/gallery" className="text-link">
              See everyone
            </Link>
          </div>
          <div className="grid">
            {recent.map((c) => (
              <CharacterCard key={c._id} character={c} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
