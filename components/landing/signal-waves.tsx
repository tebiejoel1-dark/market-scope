import { memo } from "react";
import styles from "./landing.module.css";

// Deux faisceaux de courbes. Les points lumineux sont purement décoratifs.
function ribbon(t: number) {
  return `M-50 ${200 + t * 276}
    C180 ${240 + t * 400} 222 ${680 - t * 310} 490 ${515 + t * 58}
    S880 ${620 - t * 138} 1060 ${490 + t * 35}
    S1310 ${120 + t * 605} 1510 ${218 + t * 64}`;
}

export const SignalWaves = memo(function SignalWaves() {
  return (
    <svg aria-hidden className={styles.waves} viewBox="0 0 1440 660" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id="wave" x1="0" x2="1">
          <stop stopColor="#875afa" />
          <stop offset=".14" stopColor="var(--crest)" />
          <stop offset=".36" stopColor="#7841fd" stopOpacity=".35" />
          <stop offset=".55" stopColor="#7368ff" stopOpacity=".24" />
          <stop offset=".76" stopColor="#9263ff" stopOpacity=".7" />
          <stop offset=".9" stopColor="var(--crest)" />
          <stop offset="1" stopColor="#685aff" />
        </linearGradient>
        <radialGradient id="flare">
          <stop stopColor="white" /><stop offset=".13" stopColor="#cfb4ff" />
          <stop offset=".32" stopColor="#9c73ff" stopOpacity=".7" />
          <stop offset="1" stopColor="#6935ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className={styles.haze} stroke="url(#wave)">
        <path d={ribbon(.3)} strokeWidth="88" opacity=".38" />
        <path d={ribbon(.08)} strokeWidth="12" opacity=".85" />
      </g>
      <g stroke="url(#wave)" className={styles.current}>
        {Array.from({length: 44}, (_, i) =>
          <path key={i} d={ribbon(i / 43)} strokeWidth={i === 0 ? 2 : .95} opacity={1 - i / 52} />
        )}
        <path d={ribbon(0)} className={styles.trace} strokeWidth="2.5" stroke="var(--crest)" />
      </g>
      <g stroke="url(#wave)" className={styles.echo}>
        {Array.from({length: 24}, (_, i) =>
          <path key={i} d={`M-10 ${520 + i * 3} Q195 ${211 + i * 10} 370 ${450 + i * 6} T825 ${540 - i * 2} T1140 ${430 + i * 4} T1460 ${360 + i * 8}`} opacity=".38" strokeWidth=".8" />
        )}
      </g>
      {Array.from({length: 96}, (_, i) => {
        const x = (i * 97) % 1440;
        const y = (i * i * 37) % 610 + 12;
        return (x < 345 || x > 1095 || y > 500) &&
          <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 1.5 : .85} fill="var(--accent)" opacity=".68" />;
      })}
      {[[144,333],[308,489],[1137,405],[1330,228],[1010,531],[72,468]].map(([x,y],i) =>
        <g key={x} className={styles.beacon} style={{ animationDelay: -i * .8 + "s" }}>
          <circle cx={x} cy={y} r="21" fill="url(#flare)" />
          <circle cx={x} cy={y} r="3.6" fill="white" />
        </g>
      )}
    </svg>
  );
});
