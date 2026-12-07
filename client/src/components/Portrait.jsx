import { useEffect, useState } from 'react';

function hash(text) {
  let h = 7;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// Drawn when a character has no picture (or the picture link is broken).
function Sigil({ name }) {
  const seed = hash(name);
  const hue = seed % 360;
  const id = `sg${seed}`;
  const initial = name.trim().charAt(0).toUpperCase();
  return (
    <svg viewBox="0 0 200 270" role="img" aria-label={`Sigil for ${name}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={id} cx="50%" cy="38%" r="75%">
          <stop offset="0%" stopColor={`hsl(${hue} 38% 24%)`} />
          <stop offset="100%" stopColor={`hsl(${(hue + 40) % 360} 40% 7%)`} />
        </radialGradient>
      </defs>
      <rect width="200" height="270" fill={`url(#${id})`} />
      <circle cx="100" cy="112" r="62" fill="none" stroke="rgba(233,224,207,.28)" strokeWidth="1" />
      <circle cx="100" cy="112" r="50" fill="none" stroke="rgba(212,162,76,.45)" strokeWidth="1" strokeDasharray="2 6" />
      <path d="M100 38 L108 112 L100 186 L92 112 Z" fill="rgba(233,224,207,.06)" />
      <text
        x="100"
        y="136"
        textAnchor="middle"
        fontFamily="'IM Fell English', serif"
        fontSize="78"
        fill="rgba(233,224,207,.88)"
      >
        {initial}
      </text>
    </svg>
  );
}

export default function Portrait({ character, className = '' }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [character.image]);

  return (
    <div className={`portrait ${className}`}>
      {character.image && !broken ? (
        <img src={character.image} alt={character.name} loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <Sigil name={character.name} />
      )}
    </div>
  );
}
