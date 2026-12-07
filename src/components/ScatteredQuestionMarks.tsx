import React from 'react';

const MERGED_MARKS = [
  { top: '4%', left: '8%', size: 22, rotate: -14, opacity: 0.14 },
  { top: '9%', right: '9%', size: 25, rotate: 16, opacity: 0.12 },
  { top: '19%', left: '7%', size: 19, rotate: 10, opacity: 0.12 },
  { top: '25%', right: '8%', size: 23, rotate: -12, opacity: 0.13 },
  { top: '35%', left: '9%', size: 22, rotate: -18, opacity: 0.11 },
  { top: '42%', right: '10%', size: 20, rotate: 15, opacity: 0.12 },
  { top: '53%', left: '8%', size: 21, rotate: -10, opacity: 0.11 },
  { top: '61%', right: '8%', size: 22, rotate: 14, opacity: 0.12 },
  { top: '72%', left: '7%', size: 18, rotate: -12, opacity: 0.1 },
  { top: '81%', right: '9%', size: 23, rotate: 16, opacity: 0.11 },
  { top: '91%', left: '10%', size: 20, rotate: -14, opacity: 0.12 },
];

export const ScatteredQuestionMarks: React.FC = () => {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {MERGED_MARKS.map((mark, index) => (
        <svg
          key={index}
          viewBox="0 0 32 42"
          fill="none"
          style={{
            position: 'absolute',
            top: mark.top,
            left: mark.left,
            right: mark.right,
            width: `${mark.size}px`,
            height: `${Math.round(mark.size * 1.3)}px`,
            transform: `rotate(${mark.rotate}deg)`,
            opacity: mark.opacity,
          }}
        >
          <path
            d="M8.5 13.5C8.5 8.5 12.2 5.5 16.5 5.5C20.9 5.5 23.8 8.3 23.8 12.2C23.8 16.3 20.1 17.8 17.5 20.4C16.1 21.8 15.8 23.4 15.8 25.5"
            stroke="#9C8477"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="15.8" cy="33.2" r="1.9" fill="#9C8477" />
        </svg>
      ))}
    </div>
  );
};
