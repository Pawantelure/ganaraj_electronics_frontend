import React from "react";

export default function GanarajLogo({
  size = 40,
  showText = true,
  variant = "dark",
  subtitle = "",
}) {
  const isLightText = variant === "light";

  return (
    <span className={`brand-lockup ${isLightText ? "brand-lockup-light" : ""}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="brand-emblem"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="geBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="55%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="geGold" x1="18" y1="12" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>

        <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#geBg)" />
        <rect
          x="5.5"
          y="5.5"
          width="53"
          height="53"
          rx="14.5"
          stroke="rgba(147, 197, 253, 0.45)"
          strokeWidth="1.5"
        />

        {/* Subtle circuit traces */}
        <path
          d="M14 20H20M44 20H50M14 44H20M44 44H50"
          stroke="rgba(147, 197, 253, 0.45)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="13" cy="20" r="2" fill="#60a5fa" />
        <circle cx="51" cy="20" r="2" fill="#60a5fa" />
        <circle cx="13" cy="44" r="2" fill="#60a5fa" />
        <circle cx="51" cy="44" r="2" fill="#60a5fa" />

        {/* Stylized G + Lightning Power Crest */}
        <path
          d="M32 14C22.06 14 15 21.1 15 31.5C15 41.9 22.06 49 32 49C39.2 49 45.1 45.2 47.4 39.2C47.9 37.9 47 36.5 45.6 36.5H33.5"
          stroke="url(#geGold)"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Electric spark / crown accent */}
        <path
          d="M34 21L27 32H34L30 42L41 29H34L38 21H34Z"
          fill="#ffffff"
        />
      </svg>

      {showText && (
        <span className="brand-text-wrap">
          <span className="brand-title">
            Ganaraj <span>Electronics</span>
          </span>
          {subtitle && <span className="brand-subtitle">{subtitle}</span>}
        </span>
      )}
    </span>
  );
}
