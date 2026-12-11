import React from 'react';
import { BURGER_STEPS, NOODLE_STEPS, REAL_ASSETS } from '../data/cafeData';

export const FoodAssemblySections: React.FC = () => {
  return (
    <>
      {/* Burger assembly section with real transparent studio-photo layers */}
      <section className="mk dk" id="burgerSec">
        <div>
          <h3>
            Stacked fresh,
            <br />
            layer by layer.
          </h3>
          <ul className="cap">
            {BURGER_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>

        <svg
          className="fig"
          viewBox="0 0 400 440"
          role="img"
          aria-label="A pure-veg gourmet burger assembling layer by layer with real ingredients"
        >
          <defs>
            <filter id="bsh" x="-15%" y="-15%" width="130%" height="150%">
              <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity=".48" />
            </filter>
          </defs>

          {/* Real ceramic stoneware plate */}
          <g className="pl">
            <image
              href={REAL_ASSETS.burgerPlate}
              x="12"
              y="346"
              width="376"
              height="74"
              preserveAspectRatio="xMidYMid meet"
              filter="url(#bsh)"
            />
          </g>

          {/* Layer 1: Toasted brioche bottom bun */}
          <g className="L">
            <image
              href={REAL_ASSETS.burgerBottomBun}
              x="60"
              y="308"
              width="280"
              height="82"
              preserveAspectRatio="xMidYMid meet"
              filter="url(#bsh)"
            />
          </g>

          {/* Layer 2: Flame-grilled herb veg patty */}
          <g className="L">
            <image
              href={REAL_ASSETS.burgerPatty}
              x="54"
              y="264"
              width="292"
              height="82"
              preserveAspectRatio="xMidYMid meet"
              filter="url(#bsh)"
            />
          </g>

          {/* Layer 3: Melted cheddar cheese slice */}
          <g className="L">
            <image
              href={REAL_ASSETS.burgerCheese}
              x="54"
              y="252"
              width="292"
              height="74"
              preserveAspectRatio="xMidYMid meet"
              filter="url(#bsh)"
            />
          </g>

          {/* Layer 4: Sliced red onions and juicy tomatoes */}
          <g className="L">
            <image
              href={REAL_ASSETS.burgerTomatoOnion}
              x="58"
              y="218"
              width="284"
              height="76"
              preserveAspectRatio="xMidYMid meet"
              filter="url(#bsh)"
            />
          </g>

          {/* Layer 5: Crisp ruffled iceberg lettuce */}
          <g className="L">
            <image
              href={REAL_ASSETS.burgerLettuce}
              x="44"
              y="200"
              width="312"
              height="68"
              preserveAspectRatio="xMidYMid meet"
              filter="url(#bsh)"
            />
          </g>

          {/* Layer 6: Tangy house chipotle sauce drizzle */}
          <g className="L">
            <image
              href={REAL_ASSETS.burgerSauce}
              x="70"
              y="196"
              width="260"
              height="76"
              preserveAspectRatio="xMidYMid meet"
              filter="url(#bsh)"
            />
          </g>

          {/* Layer 7: Golden toasted sesame brioche top bun */}
          <g className="L">
            <image
              href={REAL_ASSETS.burgerTopBun}
              x="54"
              y="112"
              width="292"
              height="124"
              preserveAspectRatio="xMidYMid meet"
              filter="url(#bsh)"
            />
          </g>

          {/* Rising steam */}
          <g
            className="stm"
            fill="none"
            stroke="#fff4d6"
            strokeWidth="5"
            strokeLinecap="round"
            opacity=".5"
          >
            <path
              className="sd"
              d="M150 96c-12-14 12-22 0-44M200 80c-12-14 12-22 0-44M250 96c-12-14 12-22 0-44"
            />
          </g>
        </svg>
      </section>

      {/* Scroll-driven Masala Maggi assembly */}
      <section className="mk lt" id="noodles">
        <div>
          <h3>
            Piping hot,
            <br />
            straight to
            <br />
            your table.
          </h3>
          <ul className="cap">
            {NOODLE_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>

        <div
          className="fig noodle-stage"
          role="img"
          aria-label="A crimson Cafe ETC bowl filling with Masala Maggi and hot broth, finished with spring onion, chilli, and bamboo chopsticks"
        >
          <img
            className="noodle-stage__still noodle-stage__still--served"
            src="/assets/real/noodle-pour-served.webp"
            loading="lazy"
            decoding="async"
            alt=""
          />
          <img
            className="noodle-stage__still noodle-stage__still--empty"
            src="/assets/real/noodle-pour-empty.webp"
            loading="lazy"
            decoding="async"
            alt=""
          />
          <video
            className="noodle-stage__source"
            data-src="/assets/real/noodle-pour-hd.mp4"
            data-mobile-src="/assets/real/noodle-pour-mobile.mp4"
            preload="none"
            muted
            playsInline
            aria-hidden="true"
            tabIndex={-1}
          />
          <canvas className="noodle-stage__canvas" aria-hidden="true" />
        </div>
      </section>
    </>
  );
};
