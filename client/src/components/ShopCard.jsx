import { chipHue, PRICE } from '../themes';

export const Stars = ({ value }) => (
  <span className="stars" aria-label={`${value} out of 5`}>
    <b>{value ? value.toFixed(1) : 'New'}</b>
    {value ? <i style={{ '--p': `${(value / 5) * 100}%` }}>★★★★★</i> : null}
  </span>
);

export default function ShopCard({ shop, active, fav, onSelect, onFav }) {
  return (
    <article className={'card' + (active ? ' active' : '')} style={{ '--cup': `hsl(${chipHue(shop.name)} 60% 52%)` }}>
      <button className="cardmain" onClick={() => onSelect(shop._id)} aria-label={`Open ${shop.name}`}>
        <span className="cup" aria-hidden="true">{shop.name[0]}</span>
        <span className="info">
          <span className="name">{shop.name}</span>
          <span className="meta">
            <Stars value={shop.avgRating} />
            <span>{shop.reviewCount} reviews</span>
            <span>{PRICE[shop.priceLevel]}</span>
            {shop.distanceKm != null && <span>{shop.distanceKm.toFixed(1)} km</span>}
          </span>
          <span className="where">{shop.address}, {shop.city}</span>
          <span className="tags">{shop.tags.slice(0, 3).map((t) => <em key={t}>{t}</em>)}</span>
        </span>
      </button>
      <button className={'heart' + (fav ? ' on' : '')} onClick={() => onFav(shop._id)} aria-pressed={fav} aria-label={fav ? 'Remove from favourites' : 'Save to favourites'}>
        {fav ? '♥' : '♡'}
      </button>
    </article>
  );
}
