/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  textColorClass?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function Logo({
  className = '',
  showText = true,
  textColorClass = 'text-[#1B3B6F]',
  size = 'md'
}: LogoProps) {
  // Determine dimensions based on size
  const dimensions = {
    sm: { logoHeight: 'h-10', textClass: 'text-lg' },
    md: { logoHeight: 'h-14', textClass: 'text-2xl' },
    lg: { logoHeight: 'h-24', textClass: 'text-4xl' },
    xl: { logoHeight: 'h-36', textClass: 'text-5xl' },
  }[size];

  return (
    <div className={`flex flex-col items-center justify-center gap-2 ${className}`} dir="ltr">
      {/* Precision Vector SVG Logo replicating the user's uploaded logo */}
      <svg
        className={`${dimensions.logoHeight} w-auto`}
        viewBox="0 0 200 135"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Wheels shadow / grounding */}
        <ellipse cx="94" cy="118" rx="14" ry="3" fill="#E2E8F0" />
        <ellipse cx="140" cy="118" rx="14" ry="3" fill="#E2E8F0" />

        {/* Speed lines on the back-left */}
        <path d="M40 50H60" stroke="#163A6E" strokeWidth="5" strokeLinecap="round" />
        <path d="M45 62H60" stroke="#163A6E" strokeWidth="5" strokeLinecap="round" />
        <path d="M35 74H60" stroke="#163A6E" strokeWidth="5" strokeLinecap="round" />

        {/* Truck Blue Body (Solid Silhouette) */}
        <path
          d="M72 38C61.5 38 52 46.5 52 57V86C52 92.6 57.4 98 64 98H78C78.4 93 82.5 89 87.5 89C92.5 89 96.6 93 97 98H122.5C122.9 93 127 89 132 89C137 89 141.1 93 141.5 98H152C155.3 98 158 95.3 158 92V66C158 60 152 52 143 52H133.5C133.5 52 131 43 128 38H72Z"
          fill="#163A6E"
        />

        {/* Windshield / Cab window */}
        <path
          d="M136.5 56.5H144.5C148.5 56.5 151.5 59.5 151.5 63.5V69.5C151.5 70.3 150.8 71 150 71H133C132.2 71 131.5 70.3 131.5 69.5V62C131.5 58.5 133.5 56.5 136.5 56.5Z"
          fill="white"
        />

        {/* Styled Letter "S" embedded inside the blue container portion */}
        {/* Precise SVG vector path for the letter S inside the truck */}
        <path
          d="M93.5 50.5H75C73.4 50.5 72.5 51.5 72.5 53.5V57.5C72.5 59.5 73.4 60.5 75 60.5H91C93.5 60.5 95.5 62.5 95.5 65.5V68.5C95.5 71.5 93.5 73.5 91 73.5H72.5C70.9 73.5 70 74.5 70 76.5V80.5C70 82.5 70.9 83.5 72.5 83.5H91C98 83.5 101.5 79.5 101.5 73.5V70.5C101.5 67.5 99.5 64.5 97 63.5C99.5 62.5 101.5 59.5 101.5 56.5V53.5C101.5 50.5 98 46.5 91.5 46.5M98.5 73.5H78.5C77.5 73.5 77 74 77 75V76.5C77 77.5 77.5 78 78.5 78H98.5C99.5 78 100 77.5 100 76.5V75C100 74 99.5 73.5 98.5 73.5Z"
          fill="white"
          style={{ display: 'none' }} /* Hidden separate layer since we will draw S as a custom path below */
        />
        
        {/* The beautiful bold custom "S" shape from the image, optimized for pixel precision */}
        <path
          d="M102 48H66C63.8 48 62 49.8 62 52V57C62 59.2 63.8 61 66 61H91C94 61 95 62.5 95 64.5C95 66.5 94 68 91 68H73C70.8 68 69 69.8 69 72V81C69 83.2 70.8 85 73 85H102C104.2 85 106 83.2 106 81V76C106 73.8 104.2 72 102 72H81C78 72 77 70.5 77 68.5C77 66.5 78 65 81 65H102C104.2 65 106 63.2 106 61V52C106 49.8 104.2 48 102 48Z"
          fill="white"
        />

        {/* Left Wheel */}
        <circle cx="87.5" cy="98" r="13" fill="#163A6E" />
        <circle cx="87.5" cy="98" r="5" fill="white" />

        {/* Right Wheel */}
        <circle cx="132" cy="98" r="13" fill="#163A6E" />
        <circle cx="132" cy="98" r="5" fill="white" />
      </svg>

      {/* Brand typographic signature */}
      {showText && (
        <div className="text-center">
          <span className={`font-sans font-bold tracking-tight block ${dimensions.textClass} ${textColorClass}`}>
            ShipGate
          </span>
          <span className="text-[10px] text-slate-400 font-bold block tracking-widest mt-[-2px]">
            شِب قيت للشحن
          </span>
        </div>
      )}
    </div>
  );
}
