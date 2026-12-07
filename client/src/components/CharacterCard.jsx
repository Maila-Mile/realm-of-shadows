import { Link } from 'react-router-dom';
import Portrait from './Portrait.jsx';
import { useFavorites } from '../favorites.jsx';

export default function CharacterCard({ character }) {
  const { has, toggle } = useFavorites();
  const kept = has(character._id);

  return (
    <article className={`card card-${character.type}`}>
      <button
        type="button"
        className="keep"
        aria-pressed={kept}
        aria-label={kept ? `Remove ${character.name} from kept` : `Keep ${character.name}`}
        onClick={() => toggle(character._id)}
      >
        {kept ? 'Kept' : 'Keep'}
      </button>
      <Link to={`/character/${character._id}`} className="card-link">
        <Portrait character={character} />
        <h3>{character.name}</h3>
        <p className="card-source">{character.source}</p>
      </Link>
    </article>
  );
}
