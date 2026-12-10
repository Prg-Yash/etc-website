import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  CAFE_INFO,
  COMBO_DEALS,
  FAVOURITE_CARDS,
  MENU_BOARD,
  SWEET_ENDINGS,
} from '../data/cafeData';

interface MenuAndVisitSectionsProps {
  reducedMotion: boolean;
}

export const MenuAndVisitSections: React.FC<MenuAndVisitSectionsProps> = ({
  reducedMotion,
}) => {
  const categories = Object.keys(MENU_BOARD);
  const [activeCategory, setActiveCategory] = useState<string>(categories[0]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !listRef.current) return;
    const items = listRef.current.querySelectorAll('.it');
    gsap.from(items, {
      y: 26,
      opacity: 0,
      duration: 0.6,
      stagger: 0.05,
      ease: 'power3.out',
      overwrite: true,
    });
  }, [activeCategory, reducedMotion]);

  const activeItems = MENU_BOARD[activeCategory] ?? [];

  return (
    <>
      {/* Favourites 3D tilt cards with real transparent food cutouts */}
      <section className="menu" id="menu">
        <h3>What&apos;s on the table</h3>
        <p className="lead">A few pure-veg Mulund favourites to start with</p>
        <div className="grid">
          {FAVOURITE_CARDS.map((card) => (
            <div className="card" key={card.title}>
              <div className="dish-art">
                <img src={card.image} alt={card.alt} referrerPolicy="no-referrer" />
              </div>
              <div>
                <h4>{card.title}</h4>
                <p>{card.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full Pure Veg Menu Board */}
      <section className="mb" id="fullmenu">
        <h3>
          The full <em>menu</em>
        </h3>
        <p className="veg-line">
          {CAFE_INFO.dietary} · {CAFE_INFO.cuisines}
        </p>
        <div className="tabs" role="tablist" aria-label="Menu categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              className={activeCategory === category ? 'on' : ''}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="list" ref={listRef} role="tabpanel">
          {activeItems.map((item) => (
            <div className="it" key={item.name}>
              <div>
                <b>{item.name}</b>
                <small>{item.description}</small>
              </div>
              <i />
              <span>&#8377;{item.price}</span>
            </div>
          ))}
        </div>
        <p className="note">
          100% Pure Vegetarian kitchen &mdash; prices are indicative of dine-in menu; ask at the
          counter for daily chef specials and Swiggy Dineout offers.
        </p>
      </section>

      {/* Combos & Sweet Endings */}
      <section className="cm" id="combos">
        <h3>
          Combos worth <em>sharing</em>
        </h3>
        <div className="cg">
          {COMBO_DEALS.map((combo) => (
            <div className="cb" key={combo.title}>
              <span className="tag">{combo.tag}</span>
              <h4>{combo.title}</h4>
              <p>{combo.description}</p>
              <div className="pr">
                &#8377;{combo.price}
                <s>&#8377;{combo.originalPrice}</s>
              </div>
            </div>
          ))}
        </div>
        <h5>Sweet endings &amp; thick shakes</h5>
        <div className="sw">
          {SWEET_ENDINGS.map((sweet) => (
            <div key={sweet.name}>
              {sweet.name} <span>&#8377;{sweet.price}</span>
            </div>
          ))}
        </div>
        <p className="note">
          Pre-book via Swiggy Dineout for flat 15% off on your total dine-in bill (Mon–Sun).
        </p>
      </section>

      {/* Verified Google & Dineout Stats */}
      <section className="stats">
        <div>
          <b data-n={CAFE_INFO.rating} data-f="1">
            0
          </b>
          <span>stars from {CAFE_INFO.reviewCount} Google ratings</span>
        </div>
        <div>
          <b data-n={CAFE_INFO.reviewCount}>0</b>
          <span>reviews and counting</span>
        </div>
        <div>
          <b>
            &#8377;
            <em style={{ fontStyle: 'normal' }} data-n={CAFE_INFO.averagePerPerson}>
              0
            </em>
          </b>
          <span>average per person (&#8377;{CAFE_INFO.costForTwo} for two · Pure Veg)</span>
        </div>
      </section>

      {/* Real Mulund West Visit Details */}
      <section className="visit" id="visit">
        <div>
          <h3>Pull up a chair.</h3>
          <p className="visit-sub">{CAFE_INFO.devanagariName}</p>
        </div>
        <dl>
          <div>
            <dt>Where</dt>
            <dd>
              {CAFE_INFO.address}
              <div className="amenities">Plus Code: {CAFE_INFO.plusCode}</div>
            </dd>
          </div>
          <div>
            <dt>Open</dt>
            <dd>{CAFE_INFO.hours}</dd>
          </div>
          <div>
            <dt>Call</dt>
            <dd>
              <a href={CAFE_INFO.phoneHref}>{CAFE_INFO.phoneDisplay}</a>
            </dd>
          </div>
          <div>
            <dt>Good to know</dt>
            <dd>{CAFE_INFO.amenities.join(' · ')}</dd>
          </div>
          <div className="btns">
            <a href={CAFE_INFO.mapsUrl} target="_blank" rel="noopener noreferrer">
              Get directions
            </a>
            <a
              className="alt"
              href={CAFE_INFO.swiggyDineoutUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Reserve on Swiggy
            </a>
            <a className="out" href={CAFE_INFO.phoneHref}>
              Call {CAFE_INFO.phoneDisplay}
            </a>
          </div>
        </dl>
      </section>

      {/* Interactive Footer */}
      <footer>
        <div className="big" id="big" aria-label="ETC">
          <span>E</span>
          <span>T</span>
          <span>C</span>
        </div>
        <small>
          {CAFE_INFO.fullName} · {CAFE_INFO.dietary} · Mulund West, Mumbai
        </small>
      </footer>
    </>
  );
};
