'use client';

const SK = {
  Madrid: (
    <svg viewBox="0 0 960 170" preserveAspectRatio="xMidYMax meet">
      <rect x="120" y="90" width="70" height="80" /><rect x="200" y="60" width="55" height="110" />
      <path d="M227 60 v-22" /><circle cx="227" cy="30" r="7" />
      <rect x="300" y="100" width="90" height="70" /><rect x="410" y="70" width="60" height="100" />
      <polygon points="440,70 425,45 455,45" /><rect x="500" y="95" width="120" height="75" />
      <rect x="640" y="55" width="50" height="115" /><rect x="710" y="105" width="80" height="65" />
    </svg>
  ),
  Paris: (
    <svg viewBox="0 0 960 170" preserveAspectRatio="xMidYMax meet">
      <rect x="120" y="100" width="100" height="70" /><rect x="240" y="115" width="90" height="55" />
      <polyline points="430,170 460,40 490,170" /><line x1="442" y1="120" x2="478" y2="120" />
      <line x1="436" y1="150" x2="484" y2="150" /><path d="M455 40 v-16" />
      <rect x="560" y="90" width="80" height="80" /><path d="M600 90 a40 40 0 0 1 -40 0" />
      <rect x="680" y="110" width="110" height="60" />
    </svg>
  ),
  London: (
    <svg viewBox="0 0 960 170" preserveAspectRatio="xMidYMax meet">
      <rect x="150" y="60" width="40" height="110" /><rect x="158" y="44" width="24" height="16" />
      <line x1="170" y1="44" x2="170" y2="30" /><rect x="240" y="100" width="90" height="70" />
      <path d="M285 100 a45 30 0 0 1 -45 0" /><rect x="360" y="50" width="55" height="120" />
      <rect x="440" y="90" width="70" height="80" /><polygon points="540,80 575,40 610,80" />
      <rect x="540" y="80" width="70" height="90" /><rect x="660" y="105" width="120" height="65" />
    </svg>
  ),
};

export default function Skyline({ city }) {
  if (!city || !SK[city]) return <div className="skyline" />;
  return <div className="skyline">{SK[city]}</div>;
}
