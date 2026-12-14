import { TAGS } from '../themes';

export default function Filters({ f, setF, hasPos, onLocate, locating }) {
  const toggleTag = (t) => setF({ ...f, tags: f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t] });
  return (
    <section className="filters" aria-label="Filters">
      <div className="chips">
        {TAGS.map((t) => (
          <button key={t} className={'chip' + (f.tags.includes(t) ? ' on' : '')} aria-pressed={f.tags.includes(t)} onClick={() => toggleTag(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="row">
        <label>Rating
          <select value={f.minRating} onChange={(e) => setF({ ...f, minRating: e.target.value })}>
            <option value="">Any</option><option value="3">3+</option><option value="4">4+</option><option value="4.5">4.5+</option>
          </select>
        </label>
        <label>Price
          <select value={f.maxPrice} onChange={(e) => setF({ ...f, maxPrice: e.target.value })}>
            <option value="">Any</option><option value="1">₹</option><option value="2">Up to ₹₹</option>
          </select>
        </label>
        <label>Sort by
          <select value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value })}>
            <option value="rating">Top rated</option>
            <option value="reviews">Most reviewed</option>
            <option value="name">Name</option>
            <option value="distance" disabled={!hasPos}>Nearest</option>
          </select>
        </label>
        <label>Within
          <select value={f.radius} disabled={!hasPos} onChange={(e) => setF({ ...f, radius: e.target.value })}>
            <option value="">Anywhere</option><option value="2">2 km</option><option value="5">5 km</option><option value="10">10 km</option>
          </select>
        </label>
      </div>
      <button className="btn ghost" onClick={onLocate} disabled={locating}>
        {hasPos ? 'Update my location' : locating ? 'Finding you…' : 'Use my location'}
      </button>
    </section>
  );
}
