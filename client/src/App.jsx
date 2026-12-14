import { useCallback, useEffect, useMemo, useState } from 'react';
import { getShops } from './api';
import ThemePicker from './components/ThemePicker';
import Filters from './components/Filters';
import ShopCard from './components/ShopCard';
import ShopMap from './components/ShopMap';
import ShopDrawer from './components/ShopDrawer';
import AddShop from './components/AddShop';

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

export default function App() {
  const [theme, setTheme] = useState(() => read('cf-theme', 'matcha'));
  const [q, setQ] = useState('');
  const [f, setF] = useState({ tags: [], minRating: '', maxPrice: '', sort: 'rating', radius: '' });
  const [userPos, setUserPos] = useState(null);
  const [locating, setLocating] = useState(false);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [favs, setFavs] = useState(() => read('cf-favs', []));
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [adding, setAdding] = useState(false);
  const [view, setView] = useState('list');
  const [tick, setTick] = useState(0);

  useEffect(() => { document.documentElement.dataset.theme = theme; write('cf-theme', theme); }, [theme]);
  useEffect(() => write('cf-favs', favs), [favs]);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true); setError('');
      try {
        setShops(await getShops({
          q, tags: f.tags.join(','), minRating: f.minRating, maxPrice: f.maxPrice, sort: f.sort, radius: f.radius,
          lat: userPos?.lat, lng: userPos?.lng,
        }));
      } catch (e) { setError(e.message); } finally { setLoading(false); }
    }, 250);
    return () => clearTimeout(t);
  }, [q, f, userPos, tick]);

  const locate = () => {
    if (!navigator.geolocation) return setError('Your browser does not support location.');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setUserPos({ lat: p.coords.latitude, lng: p.coords.longitude }); setF((o) => ({ ...o, sort: 'distance' })); setLocating(false); },
      () => { setError('Location blocked. Allow location access in your browser to sort by distance.'); setLocating(false); },
      { timeout: 8000 }
    );
  };

  const toggleFav = (id) => setFavs((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const visible = useMemo(() => (onlyFavs ? shops.filter((s) => favs.includes(s._id)) : shops), [shops, onlyFavs, favs]);
  const select = useCallback((id) => setSelected(id), []);

  return (
    <div className="app">
      <header className="top">
        <h1>Coffee Finder</h1>
        <div className="search">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, city, brew or vibe" aria-label="Search coffee shops" />
        </div>
        <div className="topright">
          <button className={'btn ghost' + (onlyFavs ? ' on' : '')} aria-pressed={onlyFavs} onClick={() => setOnlyFavs(!onlyFavs)}>Saved ({favs.length})</button>
          <button className="btn" onClick={() => setAdding(true)}>Add a shop</button>
          <ThemePicker theme={theme} onChange={setTheme} />
        </div>
      </header>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>List</button>
        <button role="tab" aria-selected={view === 'map'} className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}>Map</button>
      </div>

      <main className={'main view-' + view}>
        <section className="listpane">
          <Filters f={f} setF={setF} hasPos={!!userPos} onLocate={locate} locating={locating} />
          <p className="count" aria-live="polite">{loading ? 'Searching…' : `${visible.length} coffee shop${visible.length === 1 ? '' : 's'}`}</p>
          {error && <p className="error">{error}</p>}
          <div className="list">
            {visible.map((s) => (
              <ShopCard key={s._id} shop={s} active={s._id === selected} fav={favs.includes(s._id)}
                onSelect={(id) => { select(id); }} onFav={toggleFav} />
            ))}
            {!loading && !error && visible.length === 0 && (
              <p className="empty">{onlyFavs ? 'No saved shops yet. Tap the heart on any shop to save it.' : 'No shops match. Remove a filter or search for a different name, or add the shop you know.'}</p>
            )}
          </div>
        </section>
        <section className="mappane">
          <ShopMap shops={visible} selected={selected} onSelect={select} userPos={userPos} />
        </section>
      </main>

      {selected && (
        <ShopDrawer id={selected} fav={favs.includes(selected)} onFav={toggleFav}
          onClose={() => setSelected(null)} onChanged={() => setTick((t) => t + 1)} />
      )}

      {adding && <AddShop userPos={userPos} onClose={() => setAdding(false)}
        onAdded={(s) => { setAdding(false); setTick((t) => t + 1); setSelected(s._id); }} />}
    </div>
  );
}
