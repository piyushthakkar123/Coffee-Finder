import { useState } from 'react';
import { addShop } from '../api';
import { TAGS } from '../themes';

const blank = { name: '', address: '', city: '', lat: '', lng: '', description: '', hours: '', brews: '', priceLevel: 2, tags: [] };

export default function AddShop({ userPos, onClose, onAdded }) {
  const [f, setF] = useState({ ...blank, lat: userPos?.lat?.toFixed(5) ?? '', lng: userPos?.lng?.toFixed(5) ?? '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (t) => setF({ ...f, tags: f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t] });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { onAdded(await addShop({ ...f, tags: f.tags.join(',') })); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <div className="modalback" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit} aria-label="Add a coffee shop">
        <button type="button" className="close" onClick={onClose} aria-label="Close form">×</button>
        <h2>Add a coffee shop</h2>
        <label>Name<input required value={f.name} onChange={set('name')} /></label>
        <label>Address<input required value={f.address} onChange={set('address')} /></label>
        <label>City<input required value={f.city} onChange={set('city')} /></label>
        <div className="two">
          <label>Latitude<input required inputMode="decimal" value={f.lat} onChange={set('lat')} placeholder="12.97840" /></label>
          <label>Longitude<input required inputMode="decimal" value={f.lng} onChange={set('lng')} placeholder="77.64080" /></label>
        </div>
        <label>What makes it special?<textarea rows={2} maxLength={500} value={f.description} onChange={set('description')} /></label>
        <div className="two">
          <label>Opening hours<input value={f.hours} onChange={set('hours')} placeholder="Daily 8am-10pm" /></label>
          <label>Price<select value={f.priceLevel} onChange={set('priceLevel')}><option value="1">₹</option><option value="2">₹₹</option><option value="3">₹₹₹</option></select></label>
        </div>
        <label>Brews (comma separated)<input value={f.brews} onChange={set('brews')} placeholder="Espresso, V60, Cold brew" /></label>
        <div className="chips">{TAGS.map((t) => (
          <button type="button" key={t} className={'chip' + (f.tags.includes(t) ? ' on' : '')} aria-pressed={f.tags.includes(t)} onClick={() => toggle(t)}>{t}</button>
        ))}</div>
        {err && <p className="error">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save coffee shop'}</button>
      </form>
    </div>
  );
}
