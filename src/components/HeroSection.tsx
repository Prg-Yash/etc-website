import React from 'react';
import { REAL_ASSETS } from '../data/cafeData';

export const HeroSection: React.FC = () => {
  return (
    <header className="hero" id="top">
      <span className="w w1">
        <i>Eat.</i>
      </span>
      <span className="w w2 o">
        <i>Talk.</i>
      </span>
      <span className="w w3 r">
        <i>Cherish.</i>
      </span>
      <p className="sub">
        100% Pure Veg Mumbai-style street food, Masala Maggi, vada pav and pasta, served in Mulund
        West. Come hungry, stay for the conversation.
      </p>
      <a className="cta" href="#story">
        Take a look inside
      </a>

      <div className="hero-art" aria-hidden="true">
        <img className="hero-art__fallback" src={REAL_ASSETS.heroCup} alt="" decoding="async" />
        <canvas id="gl" />
      </div>

      <div className="end">
        Sip slow.<b>Stay long.</b>
      </div>
      <div className="hint" aria-hidden="true">
        SCROLL
        <i />
      </div>

      {/* Spinning real Cafe ETC circular emblem badge */}
      <svg className="badge" viewBox="0 0 200 200" aria-label="Cafe ETC Eat Talk Cherish badge">
        <circle cx="100" cy="100" r="64" fill="#1d1a17" />
        <circle
          cx="100"
          cy="100"
          r="59"
          fill="none"
          stroke="#fff4d6"
          strokeOpacity="0.18"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
        <g className="spin">
          <path
            id="cp"
            d="M100 100m-84 0a84 84 0 1 1 168 0a84 84 0 1 1-168 0"
            fill="none"
          />
          <text
            fontFamily="Bricolage Grotesque,sans-serif"
            fontWeight="800"
            fontSize="14.2"
            letterSpacing="2"
            fill="#1d1a17"
          >
            <textPath href="#cp">EAT ★ TALK ★ CHERISH ★ EAT ★ TALK ★ CHERISH ★</textPath>
          </text>
        </g>
        <text
          x="94"
          y="70"
          textAnchor="middle"
          fontFamily="Caveat Brush,cursive"
          fontSize="23"
          fill="#e23b45"
          transform="rotate(-10 94 70)"
        >
          Cafe
        </text>
        <text
          x="101"
          y="118"
          textAnchor="middle"
          fontFamily="Caveat Brush,cursive"
          fontSize="56"
          fill="#f7d560"
          transform="rotate(-11 101 110)"
        >
          ETC
        </text>
        <g transform="translate(100 142) rotate(-8)">
          <path
            d="M-23-3l1.9 4.4 4.7.5-3.5 3.2 1 4.6-4.1-2.3-4.1 2.3 1-4.6-3.5-3.2 4.7-.5z"
            fill="#e23b45"
          />
          <path
            d="M0-5.5l2.2 4.8 5.2.6-3.8 3.6 1.1 5.1L0 5.8l-4.7 2.8 1.1-5.1-3.8-3.6 5.2-.6z"
            fill="#f7d560"
          />
          <path
            d="M23-3l1.9 4.4 4.7.5-3.5 3.2 1 4.6-4.1-2.3-4.1 2.3 1-4.6-3.5-3.2 4.7-.5z"
            fill="#e23b45"
          />
        </g>
      </svg>
    </header>
  );
};
