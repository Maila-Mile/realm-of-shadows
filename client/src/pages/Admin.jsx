import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const EMPTY = {
  name: '',
  type: 'game',
  source: '',
  image: '',
  description: '',
  abilities: '',
  power: 50,
  magic: 50,
  speed: 50,
  resolve: 50,
};
const STATS = ['power', 'magic', 'speed', 'resolve'];

function toForm(c) {
  return {
    name: c.name,
    type: c.type,
    source: c.source,
    image: c.image || '',
    description: c.description,
    abilities: (c.abilities || []).join('\n'),
    power: c.stats?.power ?? 50,
    magic: c.stats?.magic ?? 50,
    speed: c.stats?.speed ?? 50,
    resolve: c.stats?.resolve ?? 50,
  };
}

function toPayload(f) {
  return {
    name: f.name.trim(),
    type: f.type,
    source: f.source.trim(),
    image: f.image.trim(),
    description: f.description.trim(),
    abilities: f.abilities.split('\n').map((a) => a.trim()).filter(Boolean),
    stats: Object.fromEntries(STATS.map((k) => [k, Number(f[k])])),
  };
}

export default function Admin() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [editing, setEditing] = useState(null); // null | 'new' | character
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // If the server says our session is no longer valid, go back to sign in.
  const handleFailure = useCallback(
    (err, setter) => {
      if (err.status === 401) {
        logout();
        navigate('/admin/login');
      } else {
        setter(err.message);
      }
    },
    [logout, navigate]
  );

  const load = useCallback(() => {
    setLoading(true);
    api
      .list({ sort: 'newest' })
      .then((data) => {
        setItems(data);
        setError('');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  function openNew() {
    setForm(EMPTY);
    setFormError('');
    setEditing('new');
  }
  function openEdit(c) {
    setForm(toForm(c));
    setFormError('');
    setEditing(c);
  }
  function closeForm() {
    setEditing(null);
  }
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = toPayload(form);
      if (editing === 'new') await api.create(payload, token);
      else await api.update(editing._id, payload, token);
      setNotice(editing === 'new' ? `${payload.name} was added.` : `${payload.name} was updated.`);
      closeForm();
      load();
    } catch (err) {
      handleFailure(err, setFormError);
    } finally {
      setSaving(false);
    }
  }

  async function remove(c) {
    if (!window.confirm(`Delete ${c.name}? This cannot be undone.`)) return;
    try {
      await api.remove(c._id, token);
      setNotice(`${c.name} was deleted.`);
      load();
    } catch (err) {
      handleFailure(err, setError);
    }
  }

  return (
    <div className="admin-shell">
      <header className="admin-bar">
        <h1>Admin dashboard</h1>
        <div className="admin-bar-actions">
          <Link to="/" className="text-link">
            View site
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => {
              logout();
              navigate('/admin/login');
            }}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="admin-main">
        <div className="admin-toolbar">
          <p className="muted">
            {items.length} {items.length === 1 ? 'character' : 'characters'}
          </p>
          <button type="button" className="btn btn-primary" onClick={openNew}>
            Add character
          </button>
        </div>

        {notice && (
          <p className="notice notice-ok" role="status">
            {notice}
          </p>
        )}
        {error && (
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        )}
        {loading && <p className="muted">Loading…</p>}

        {!loading && !error && items.length === 0 && (
          <div className="empty">
            <p>No characters yet. Add the first one, or run npm run seed on the server to load a starter set.</p>
          </div>
        )}

        {items.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Type</th>
                  <th scope="col">Source</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c._id}>
                    <td>{c.name}</td>
                    <td>
                      <span className={`tag tag-${c.type}`}>{c.type === 'game' ? 'Game' : 'Animated'}</span>
                    </td>
                    <td>{c.source}</td>
                    <td className="row-actions">
                      <button type="button" className="btn btn-ghost btn-small" onClick={() => openEdit(c)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-danger btn-small" onClick={() => remove(c)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div className="drawer-backdrop" onClick={closeForm}>
          <form
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="form-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={save}
          >
            <h2 id="form-title">{editing === 'new' ? 'Add character' : `Edit ${editing.name}`}</h2>

            <label>
              Name
              <input className="input" value={form.name} onChange={set('name')} required maxLength={80} />
            </label>

            <div className="two">
              <label>
                Type
                <select className="input" value={form.type} onChange={set('type')}>
                  <option value="game">Game</option>
                  <option value="animated">Animated</option>
                </select>
              </label>
              <label>
                Source (game or show)
                <input className="input" value={form.source} onChange={set('source')} required maxLength={120} />
              </label>
            </div>

            <label>
              Image link (optional)
              <input
                className="input"
                type="url"
                placeholder="https://..."
                value={form.image}
                onChange={set('image')}
              />
              <span className="hint">Without one, the site draws a sigil from the name.</span>
            </label>

            <label>
              Description
              <textarea
                className="input"
                rows={4}
                value={form.description}
                onChange={set('description')}
                required
                maxLength={1500}
              />
            </label>

            <label>
              Abilities
              <textarea className="input" rows={4} value={form.abilities} onChange={set('abilities')} />
              <span className="hint">One ability per line.</span>
            </label>

            <fieldset className="stat-fields">
              <legend>Stats from 0 to 100</legend>
              {STATS.map((k) => (
                <label key={k}>
                  {k.charAt(0).toUpperCase() + k.slice(1)}
                  <input
                    className="input"
                    type="number"
                    min="0"
                    max="100"
                    value={form[k]}
                    onChange={set(k)}
                    required
                  />
                </label>
              ))}
            </fieldset>

            {formError && (
              <p className="notice notice-error" role="alert">
                {formError}
              </p>
            )}

            <div className="drawer-actions">
              <button type="button" className="btn btn-ghost" onClick={closeForm}>
                Cancel
              </button>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save character'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
