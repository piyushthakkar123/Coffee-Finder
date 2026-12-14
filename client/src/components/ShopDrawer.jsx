import { useEffect, useState } from 'react';
import { getShop, addReview } from '../api';
import { PRICE } from '../themes';
import { Stars } from './ShopCard';

export default function ShopDrawer({ id, fav, onFav, onClose, onChanged }) {
  const [shop, setShop] = useState(null);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ name: '', rating: 5, comment: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setShop(null); setErr('');
    getShop(id).then(setShop).catch((e) => setErr(e.message));
  }, [id]);

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      setShop(await addReview(id, form));
      setForm({ name: '', rating: 5, comment: '' });
      onChanged();
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <aside className="drawer" role="dialog" aria-label="Coffee shop details">
      <button className="close" onClick={onClose} aria-label="Close details">×</button>
      {!shop && !err && <p className="muted">Loading…</p>}
      {shop && (
        <>
          <h2>{shop.name}</h2>
          <p className="meta"><Stars value={shop.avgRating} /><span>{shop.reviewCount} reviews</span><span>{PRICE[shop.priceLevel]}</span></p>
          <p>{shop.description}</p>
          <dl>
            <dt>Address</dt><dd>{shop.address}, {shop.city}</dd>
            {shop.hours && <><dt>Hours</dt><dd>{shop.hours}</dd></>}
            {shop.brews.length > 0 && <><dt>Brews</dt><dd>{shop.brews.join(', ')}</dd></>}
          </dl>
          <div className="tags">{shop.tags.map((t) => <em key={t}>{t}</em>)}</div>
          <div className="actions">
            <a className="btn" target="_blank" rel="noreferrer"
               href={`https://www.google.com/maps/dir/?api=1&destination=${shop.location.coordinates[1]},${shop.location.coordinates[0]}`}>Get directions</a>
            <button className="btn ghost" onClick={() => onFav(shop._id)}>{fav ? 'Saved ♥' : 'Save ♡'}</button>
          </div>

          <h3>Reviews</h3>
          <form className="review" onSubmit={submit}>
            <input required maxLength={60} placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <div className="rate" role="radiogroup" aria-label="Your rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} role="radio" aria-checked={form.rating === n} className={n <= form.rating ? 'on' : ''}
                  aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setForm({ ...form, rating: n })}>★</button>
              ))}
            </div>
            <textarea maxLength={600} rows={2} placeholder="What did you order? How was it?" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
            <button className="btn" disabled={busy}>{busy ? 'Posting…' : 'Post review'}</button>
          </form>
          {err && <p className="error">{err}</p>}
          <ul className="reviews">
            {shop.reviews.length === 0 && <li className="muted">No reviews yet. Be the first to post one.</li>}
            {shop.reviews.map((r) => (
              <li key={r._id}>
                <b>{r.name}</b> <span className="stars"><b>{r.rating}</b><i style={{ '--p': `${(r.rating / 5) * 100}%` }}>★★★★★</i></span>
                {r.comment && <p>{r.comment}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
      {err && !shop && <p className="error">{err}</p>}
    </aside>
  );
}
