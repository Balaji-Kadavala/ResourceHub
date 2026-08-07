import React, { useState } from 'react';
import { Star } from 'lucide-react';

export const StarRating = ({ rating = 0, onRate = null, readOnly = false, size = 18 }) => {
  const [hover, setHover] = useState(0);

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = (hover || rating) >= star;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => onRate && onRate(star)}
            onMouseEnter={() => !readOnly && setHover(star)}
            onMouseLeave={() => !readOnly && setHover(0)}
            style={{
              background: 'none',
              border: 'none',
              cursor: readOnly ? 'default' : 'pointer',
              padding: 0,
              color: isFilled ? '#f59e0b' : 'var(--text-muted)',
              transition: 'transform 0.15s ease'
            }}
          >
            <Star 
              size={size} 
              fill={isFilled ? '#f59e0b' : 'none'} 
              strokeWidth={isFilled ? 0 : 1.5} 
            />
          </button>
        );
      })}
    </div>
  );
};
