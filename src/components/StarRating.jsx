import React, { useState } from "react";

export default function StarRating({
  value = 0,
  count = null,
  interactive = false,
  onChange = null,
  size = "md",
}) {
  const [hoverValue, setHoverValue] = useState(0);
  const displayValue = interactive && hoverValue > 0 ? hoverValue : Number(value) || 0;

  return (
    <div
      className={`star-rating star-rating-${size} ${interactive ? "star-interactive" : ""}`}
      aria-label={`Rated ${Number(value || 0).toFixed(1)} out of 5`}
    >
      <div className="stars-row" role={interactive ? "radiogroup" : undefined}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(displayValue);
          if (interactive) {
            return (
              <button
                key={star}
                type="button"
                className={`star-btn ${filled ? "filled" : ""}`}
                onClick={() => onChange && onChange(star)}
                onMouseEnter={() => setHoverValue(star)}
                onMouseLeave={() => setHoverValue(0)}
                aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                aria-checked={Number(value) === star}
                role="radio"
              >
                ★
              </button>
            );
          }
          return (
            <span key={star} className={`star-icon ${filled ? "filled" : ""}`} aria-hidden="true">
              ★
            </span>
          );
        })}
      </div>
      {count !== null && (
        <span className="rating-meta">
          <strong>{Number(value || 0).toFixed(1)}</strong>
          <span>({count})</span>
        </span>
      )}
    </div>
  );
}
