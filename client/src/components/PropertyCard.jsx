import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, BedDouble, Bath, Ruler, BadgeCheck, ChevronRight, ArrowRight } from 'lucide-react';
import { useStore } from '../store.jsx';
import { fullPrice, purposeLabel, sizeLabel, BAND_COLORS, bandOf } from '../lib/format.js';
import { cx } from './ui.jsx';

export function FavouriteButton({ id, className }) {
  const { favourites, toggleFavourite, role, toast } = useStore();
  const navigate = useNavigate();
  const on = role !== 'guest' && favourites.includes(id);
  const click = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (role === 'guest') {
      toast('Log in to save properties');
      navigate('/login');
      return;
    }
    toggleFavourite(id);
    toast(on ? 'Removed from saved properties' : 'Property saved');
  };
  return (
    <button type="button" className={cx('fav', on && 'on', className)} onClick={click} aria-pressed={on} aria-label={on ? 'Remove from saved' : 'Save property'}>
      <Heart size={17} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}

export const mapLink = (l) => `/explore?city=${l.cityId}&focus=${l.id}`;

export default function PropertyCard({ listing: l, compact, grid, active, showMap, onHover }) {
  const { config } = useStore();
  const dot = <i className="band-dot" style={{ background: BAND_COLORS[bandOf(l.price, l.purpose, config.bands)] }} title="Price band" />;
  if (grid) {
    return (
      <article className={cx('pcard', 'pcard-grid', active && 'active')} onMouseEnter={() => onHover?.(l.id)} onMouseLeave={() => onHover?.(null)}>
        <div className="pcard-media">
          <Link to={`/property/${l.id}`} tabIndex={-1}>
            <img src={l.photos[0]} alt={l.title} loading="lazy" />
          </Link>
          <span className={cx('tag', l.purpose === 'rent' && 'tag-rent')}>{purposeLabel(l.purpose)}</span>
          <FavouriteButton id={l.id} />
          <Link to={mapLink(l)} className="map-btn" aria-label={`View ${l.title} on map`} title="View on map"><MapPin size={14} /> Map</Link>
        </div>
        <div className="pcard-body">
          <p className="price">{fullPrice(l.price, l.purpose)}{dot}</p>
          <h3><Link to={`/property/${l.id}`}>{l.title}</Link></h3>
          <p className="loc"><MapPin size={13} /> {l.area}, {l.city}</p>
          <p className="facts">
            {l.beds && <span><BedDouble size={14} /> {l.beds} Beds</span>}
            {l.baths && <span><Bath size={14} /> {l.baths} Baths</span>}
            <span className="facts-size"><Ruler size={14} /> {sizeLabel(l.sqft, l.type)}</span>
          </p>
          <Link to={`/property/${l.id}`} className="btn btn-outline btn-block">View Details <ArrowRight size={14} /></Link>
        </div>
      </article>
    );
  }
  return (
    <article className={cx('pcard', compact && 'pcard-compact', active && 'active')} onMouseEnter={() => onHover?.(l.id)} onMouseLeave={() => onHover?.(null)}>
      <div className="pcard-media">
        <Link to={`/property/${l.id}`} tabIndex={-1}>
          <img src={l.photos[0]} alt={l.title} loading="lazy" />
        </Link>
        <span className={cx('tag', l.purpose === 'rent' && 'tag-rent')}>{purposeLabel(l.purpose)}</span>
        <FavouriteButton id={l.id} />
        {!compact && <span className="demo-tag">Demo listing</span>}
      </div>
      <div className="pcard-body">
        {!compact && <span className="verified"><BadgeCheck size={14} /> Verified agent</span>}
        <h3><Link to={`/property/${l.id}`}>{l.title}</Link></h3>
        <p className="loc"><MapPin size={13} /> {l.area}, {l.city}</p>
        <p className="price">
          {fullPrice(l.price, l.purpose)}
          {dot}
        </p>
        <p className="facts">
          {l.beds && <span><BedDouble size={14} /> {l.beds} Beds</span>}
          {l.baths && <span><Bath size={14} /> {l.baths} Baths</span>}
          <span><Ruler size={14} /> {sizeLabel(l.sqft, l.type)}</span>
        </p>
        {!compact && (
          <div className="pcard-links">
            <Link to={`/property/${l.id}`} className="link">View details <ChevronRight size={14} /></Link>
            {showMap && <Link to={mapLink(l)} className="link"><MapPin size={14} /> View on map</Link>}
          </div>
        )}
      </div>
    </article>
  );
}
