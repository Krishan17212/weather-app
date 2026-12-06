/** Gradients shared by every <WeatherIcon />. Render once per page. */
export default function SvgDefs() {
  return (
    <svg className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
      <defs>
        <radialGradient id="gSunCore" cx=".38" cy=".35" r=".75">
          <stop offset="0" stopColor="#fffbe0" />
          <stop offset=".35" stopColor="#ffd84a" />
          <stop offset="1" stopColor="#ff8a1f" />
        </radialGradient>
        <radialGradient id="gSunGlow">
          <stop offset="0" stopColor="#ffd54a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffb020" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gRay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe066" />
          <stop offset="1" stopColor="#ff9f1c" />
        </linearGradient>
        <linearGradient id="gCloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d5e0ec" />
        </linearGradient>
        <linearGradient id="gCloudB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef3f9" />
          <stop offset="1" stopColor="#b3c2d3" />
        </linearGradient>
        <linearGradient id="gCloudD" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9b8cb" />
          <stop offset="1" stopColor="#5d6d83" />
        </linearGradient>
        <linearGradient id="gCloudDB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8797ac" />
          <stop offset="1" stopColor="#46546a" />
        </linearGradient>
        <linearGradient id="gDrop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a5f3fc" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id="gBolt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff59d" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <radialGradient id="gMoon" cx=".35" cy=".35" r=".8">
          <stop offset="0" stopColor="#fffdf2" />
          <stop offset=".6" stopColor="#e6e7ff" />
          <stop offset="1" stopColor="#b9bdf0" />
        </radialGradient>
        <radialGradient id="gMoonGlow">
          <stop offset="0" stopColor="#c7d2fe" stopOpacity=".55" />
          <stop offset="1" stopColor="#818cf8" stopOpacity="0" />
        </radialGradient>
        {/* userSpaceOnUse: a gradient on a perfectly horizontal line otherwise doesn't render */}
        <linearGradient id="gBand" gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="56" y2="0">
          <stop offset="0" stopColor="#94a3b8" stopOpacity=".45" />
          <stop offset=".5" stopColor="#b6c2d1" />
          <stop offset="1" stopColor="#94a3b8" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id="gBandWarm" gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="56" y2="0">
          <stop offset="0" stopColor="#c79a5b" stopOpacity=".5" />
          <stop offset=".5" stopColor="#e0b97e" />
          <stop offset="1" stopColor="#c79a5b" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id="gGauge" x1="0" x2="1">
          <stop offset="0" stopColor="#fb7185" />
          <stop offset="1" stopColor="#e11d48" />
        </linearGradient>
      </defs>
    </svg>
  );
}
