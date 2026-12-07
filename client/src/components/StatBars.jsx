const LABELS = [
  ['power', 'Power'],
  ['magic', 'Magic'],
  ['speed', 'Speed'],
  ['resolve', 'Resolve'],
];

export default function StatBars({ stats = {} }) {
  return (
    <dl className="stats">
      {LABELS.map(([key, label]) => {
        const value = stats[key] ?? 50;
        return (
          <div className="stat" key={key}>
            <dt>{label}</dt>
            <dd>
              <span className="bar" aria-hidden="true">
                <i style={{ width: `${value}%` }} />
              </span>
              <b>{value}</b>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
