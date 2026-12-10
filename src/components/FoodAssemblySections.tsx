import React from 'react';
import { BURGER_STEPS, NOODLE_STEPS, REAL_ASSETS } from '../data/cafeData';
import { NOODLE_STREAM, NOODLE_TOPPING_PIECES } from '../scene/noodlePhotoStage';
import { CafeEtcLogo } from './CafeEtcLogo';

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
          aria-label="A crimson Cafe ETC bowl filling with Masala Maggi, topped with peas, carrots, chilli, fresh coriander, and bamboo chopsticks"
        >
          <div className="np-rig">
            {/* Grounded studio contact shadow under ceramic bowl base */}
            <div className="np-shadow" aria-hidden="true" />

            {/* Back half of the real glossy crimson porcelain bowl */}
            <img
              className="np-bowl-back"
              src={REAL_ASSETS.noodlesBowl}
              alt=""
              aria-hidden="true"
              decoding="async"
              referrerPolicy="no-referrer"
            />

            <div className="np-inside-bowl" aria-hidden="true">
              <img
                className="np-mound"
                src={REAL_ASSETS.maggiPlainMound}
                alt=""
                decoding="async"
              />
              {NOODLE_STREAM.map((ribbon) => (
                <img
                  key={ribbon.release}
                  className="np-cascade"
                  src={REAL_ASSETS.maggiTwirl}
                  alt=""
                  decoding="async"
                  style={{ width: `${ribbon.width}%` }}
                />
              ))}
            </div>

            {/* Exact front ceramic lip overlay + Cafe ETC circular medallion on the glossy red belly */}
            <div className="np-bowl-front-wrap" aria-hidden="true">
              <img
                className="np-bowl-front"
                src={REAL_ASSETS.noodlesBowlFront}
                alt=""
                decoding="async"
                referrerPolicy="no-referrer"
              />
              <div className="np-badge">
                <CafeEtcLogo showOuterRing={true} />
              </div>
            </div>

            <div className="np-utensils" aria-hidden="true">
              <img
                className="np-chopsticks"
                src={REAL_ASSETS.noodlesChopsticks}
                alt=""
                decoding="async"
              />
            </div>

            <div className="np-toppings" aria-hidden="true">
              {NOODLE_TOPPING_PIECES.map((piece) => (
                <div
                  key={`${piece.kind}-${piece.stagger}`}
                  className="np-topping-anchor"
                  style={{
                    left: `${piece.xPct}%`,
                    top: `${piece.yPct}%`,
                    width: `${piece.wPct}%`,
                  }}
                >
                  <img
                    className={`np-topping np-kind-${piece.kind}`}
                    src={piece.src}
                    alt=""
                    decoding="async"
                  />
                </div>
              ))}
            </div>

            {/* Soft photographic rising steam wisps above the piping-hot bowl */}
            <svg
              className="np-steam"
              viewBox="0 0 280 150"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <filter id="npSteamBlur" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="5.5" />
                </filter>
                <linearGradient id="npSteamGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="32%" stopColor="#ffffff" stopOpacity="0.68" />
                  <stop offset="72%" stopColor="#fffaf0" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g filter="url(#npSteamBlur)" stroke="url(#npSteamGrad)" strokeLinecap="round">
                <path d="M84 134 C66 102, 102 74, 82 32" strokeWidth="14" />
                <path d="M140 128 C120 92, 162 62, 138 18" strokeWidth="16" />
                <path d="M196 136 C178 104, 212 76, 192 36" strokeWidth="13" />
              </g>
            </svg>
          </div>
        </div>
      </section>
    </>
  );
};
