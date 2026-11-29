import React from 'react';

// An original, deterministic voxel landscape, drawn locally without image requests.
export default function WorldScene({ className = '' }) {
  const blocks = [];
  const cube = (x, y, z, top, left, right, key, size = 24) => {
    const px = 380 + (x - y) * size;
    const py = 180 + (x + y) * size / 2 - z * size;
    blocks.push(<g key={key}>
      <path d={`M${px},${py}l${size},${size / 2}l-${size},${size / 2}l-${size},-${size / 2}Z`} fill={top}/>
      <path d={`M${px - size},${py + size / 2}l${size},${size / 2}v${size}l-${size},-${size / 2}Z`} fill={left}/>
      <path d={`M${px},${py + size}l${size},-${size / 2}v${size}l-${size},${size / 2}Z`} fill={right}/>
    </g>);
  };
  for (let x = -8; x < 11; x++) {
    for (let y = -8; y < 11; y++) {
      if (x * x + y * y > 125) continue;
      const h = Math.max(0, Math.floor(2.5 + Math.sin(x * .6) * 1.7 + Math.cos(y * .55) * 1.6));
      const water = x > 0 && x < 4;
      for (let z = -3; z <= (water ? 0 : h); z++) {
        const surface = z === h;
        const shade = (x * 7 + y * 11 + 200) % 3;
        cube(x, y, z, water && z === 0 ? '#87d9e6' : surface ? ['#a6c955','#90b847','#b1ce66'][shade] : '#b48b61', water && z === 0 ? '#58b6cf' : surface ? '#71943e' : '#97714d', water && z === 0 ? '#46a3be' : surface ? '#5d8036' : '#7a573f', `land-${x}-${y}-${z}`);
      }
      if (!water && ((x === -4 && y === -3) || (x === 7 && y === 2) || (x === -3 && y === 7) || (x === 6 && y === -4))) {
        for (let t = 1; t < 4; t++) cube(x, y, h + t, '#aa8051', '#84603f', '#65462f', `trunk-${x}-${y}-${t}`);
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) cube(x + a, y + b, h + 4, '#a7c847', '#729536', '#527c2e', `leaf-${x}-${y}-${a}-${b}`);
        cube(x, y, h + 5, '#bfda60', '#83aa3c', '#6b9635', `crown-${x}-${y}`);
      }
    }
  }
  return <svg className={`world-scene ${className}`} viewBox="0 0 850 680" role="img" aria-label="A sunlit block-built island with green trees and a blue river">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#b4ddf5"/><stop offset="1" stopColor="#f5f4e9"/></linearGradient><radialGradient id="glow"><stop stopColor="#fff8d7"/><stop offset="1" stopColor="#fff8d7" stopOpacity="0"/></radialGradient></defs>
    <rect width="850" height="680" fill="url(#sky)"/><circle cx="630" cy="130" r="150" fill="url(#glow)"/>
    <g fill="#fffaf1" opacity=".9"><path d="M65 130h50v-22h70v22h56v24H65z"/><path d="M420 75h40V50h65v25h45v22H420z"/><path d="M610 205h45v-25h70v25h60v22H610z"/></g>
    <g opacity=".22" fill="#6b99a3"><path d="M0 370v-60h60v-50h70v-45h55v45h65v90h90v80H0z"/><path d="M570 390v-80h70v-60h55v-40h50v70h60v30h45v100z"/></g>
    <ellipse cx="405" cy="588" rx="300" ry="40" fill="#668651" opacity=".12"/>
    <g transform="translate(0 85)">{blocks}</g>
    <g transform="translate(430 360)"><path d="M0 0h32v32H0z" fill="#b98453"/><path d="M0 0h32v10H0zM0 0h7v20H0z" fill="#59442f"/><path d="M0 32h32v37H0z" fill="#459b9d"/><path d="M0 69h13v28H0zM19 69h13v28H19z" fill="#4e5e78"/><path d="M-10 34H0v31h-10zM32 34h10v31H32z" fill="#c59462"/><path d="M20 16h5v5h-5z" fill="#252f32"/></g>
  </svg>;
}
