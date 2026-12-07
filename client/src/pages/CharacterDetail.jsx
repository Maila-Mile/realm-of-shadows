import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useFavorites } from '../favorites.jsx';
import Portrait from '../components/Portrait.jsx';
import StatBars from '../components/StatBars.jsx';

export default function CharacterDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { has, toggle } = useFavorites();
  const [character, setCharacter] = useState(null);
  const [error, setError] = useState('');
  const [summoning, setSummoning] = useState(false);

  useEffect(() => {
    setCharacter(null);
    setError('');
    api
      .get(id)
      .then(setCharacter)
      .catch((e) => setError(e.message));
  }, [id]);

  async function summonAnother() {
    setSummoning(true);
    try {
      const pick = await api.random();
      navigate(`/character/${pick._id}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setSummoning(false);
    }
  }

  if (error) {
    return (
      <div className="empty">
        <p>{error}</p>
        <Link to="/gallery" className="btn btn-ghost">
          Back to the gallery
        </Link>
      </div>
    );
  }
  if (!character) return <p className="muted">Lighting the candles…</p>;

  const kept = has(character._id);

  return (
    <article className="detail">
      <Portrait character={character} className={`portrait-large portrait-${character.type}`} />
      <div className="detail-body">
        <Link to="/gallery" className="text-link">
          Back to the gallery
        </Link>
        <h1>{character.name}</h1>
        <p className="detail-source">
          From <strong>{character.source}</strong>
          <span className={`tag tag-${character.type}`}>{character.type === 'game' ? 'Game' : 'Animated'}</span>
        </p>

        <p className="detail-text">{character.description}</p>

        {character.abilities?.length > 0 && (
          <>
            <h2>Abilities</h2>
            <ul className="abilities">
              {character.abilities.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </>
        )}

        <h2>Strength of the soul</h2>
        <StatBars stats={character.stats} />

        <div className="detail-actions">
          <button
            type="button"
            className="btn btn-primary"
            aria-pressed={kept}
            onClick={() => toggle(character._id)}
          >
            {kept ? 'Kept. Remove from kept' : 'Keep this character'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={summonAnother} disabled={summoning}>
            Summon another
          </button>
        </div>
      </div>
    </article>
  );
}
