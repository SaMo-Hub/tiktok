import React from 'react';
import { C } from '../../lib/theme';
import { FONT } from '../../ui/fonts';
import { Bean } from '../../characters/Bean';
import { blinking, breathe } from '../../lib/anim';
import { LOOKS } from './cast';

// Planches explicatives de l'épisode 3 : la jarre vue du dessus (huit directions),
// la carte de Luoyang à Longxi, la coupe du pendule, la porte du palais avec le messager,
// et le sismographe moderne. Toutes en 2D, plein cadre 1080 × 1920.

const Svg: React.FC<{ children: React.ReactNode; bg: string }> = ({ children, bg }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <rect width={1080} height={1920} fill={bg} />
    {children}
  </svg>
);

const Txt: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; fill?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number }> = ({ x, y, size, children, fill = C.ink, weight = 900, anchor = 'middle', opacity = 1 }) => (
  <text x={x} y={y} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={fill} textAnchor={anchor} opacity={opacity}>{children}</text>
);

const Parchment: React.FC = () => (
  <g>
    <rect x={50} y={180} width={980} height={1180} rx={30} fill="#EFE2BF" stroke={C.ink} strokeWidth={10} />
    {[[200, 400, 140], [820, 1100, 180], [600, 300, 90]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#D9C79C" opacity={0.5} />)}
  </g>
);

// --- 1. La jarre vue du dessus : huit dragons, huit crapauds, la direction du séisme
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
export const VueDessus: React.FC<{ fall: number; arrow: number; frame: number }> = ({ fall, arrow, frame }) => {
  const cx = 540;
  const cy = 800;
  const west = 6; // index de l'ouest
  return (
    <Svg bg="#2A1D17">
      <Parchment />
      <Txt x={540} y={270} size={52}>VUE DU DESSUS</Txt>
      {DIRS.map((d, k) => {
        const a = (k * 45 - 90) * (Math.PI / 180);
        const lx = cx + Math.cos(a) * 420;
        const ly = cy + Math.sin(a) * 420 + 16;
        return <Txt key={d} x={lx} y={ly} size={48} fill={k === west && arrow > 0 ? '#B5302A' : '#6B4A24'}>{d}</Txt>;
      })}
      <circle cx={cx} cy={cy} r={190} fill="#8C6A3A" stroke={C.ink} strokeWidth={10} />
      <circle cx={cx} cy={cy} r={140} fill="#A07A44" stroke={C.ink} strokeWidth={6} />
      <circle cx={cx} cy={cy} r={40} fill="#C9A060" stroke={C.ink} strokeWidth={6} />
      {DIRS.map((d, k) => {
        const a = (k * 45 - 90) * (Math.PI / 180);
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        const t = k === west ? fall : 0;
        const ball = { x: cx + dx * (216 + 100 * t), y: cy + dy * (216 + 100 * t) };
        return (
          <g key={d}>
            {/* crapaud */}
            <circle cx={cx + dx * 316} cy={cy + dy * 316} r={40} fill="#8C6A3A" stroke={C.ink} strokeWidth={7} />
            <ellipse cx={cx + dx * 316} cy={cy + dy * 316} rx={22} ry={17} fill="#2A1A10" />
            {/* tête de dragon */}
            <circle cx={cx + dx * 206} cy={cy + dy * 206} r={30} fill="#6B4A24" stroke={C.ink} strokeWidth={7} />
            {(t < 1) && <circle cx={ball.x} cy={ball.y} r={18} fill="#E8C35A" stroke={C.ink} strokeWidth={5} />}
            {t >= 1 && <circle cx={cx + dx * 316} cy={cy + dy * 316} r={18} fill="#E8C35A" stroke={C.ink} strokeWidth={5} />}
          </g>
        );
      })}
      {arrow > 0 && (
        <g opacity={Math.min(1, arrow * 2)}>
          <path d={`M ${cx - 60} ${cy} L ${cx - 60 - 240 * Math.min(1, arrow)} ${cy}`} stroke="#B5302A" strokeWidth={22} strokeLinecap="round" />
          {arrow >= 1 && <path d={`M ${cx - 330} ${cy} l 60 -40 l 0 80 Z`} fill="#B5302A" stroke={C.ink} strokeWidth={5} />}
          <Txt x={540} y={1300} size={58} fill="#B5302A">SÉISME À L’OUEST</Txt>
        </g>
      )}
      {/* petit tremblement quand la bille tombe */}
      {fall > 0 && fall < 1 && <circle cx={cx} cy={cy} r={220 + (frame % 6) * 4} fill="none" stroke="#B5302A" strokeWidth={4} opacity={0.6} />}
    </Svg>
  );
};

// --- 2. La carte : Luoyang, Longxi, des centaines de kilomètres
export const Carte: React.FC<{ quake: number; dist: number; frame: number }> = ({ quake, dist, frame }) => {
  const luoyang = { x: 760, y: 820 };
  const longxi = { x: 300, y: 720 };
  return (
    <Svg bg="#2A1D17">
      <Parchment />
      <Txt x={540} y={290} size={56}>CHINE DES HAN</Txt>
      {/* masse continentale stylisée */}
      <path d="M 120 560 Q 240 420 420 470 Q 560 380 720 440 Q 880 420 960 560 Q 1000 760 920 920 Q 840 1100 680 1150 Q 480 1220 320 1120 Q 160 1010 130 820 Z" fill="#D9C79C" stroke="#8C6A3A" strokeWidth={6} />
      {/* fleuve Jaune */}
      <path d="M 160 640 Q 300 600 380 680 Q 460 760 560 700 Q 660 640 760 760 Q 840 860 960 820" fill="none" stroke="#5E8CA8" strokeWidth={14} strokeLinecap="round" />
      {/* montagnes */}
      {[[240, 860], [330, 900], [420, 860], [520, 950]].map(([x, y], i) => <path key={i} d={`M ${x - 40} ${y} L ${x} ${y - 60} L ${x + 40} ${y} Z`} fill="#A08A5A" stroke={C.ink} strokeWidth={4} />)}
      {/* la capitale */}
      <circle cx={luoyang.x} cy={luoyang.y} r={22} fill="#B5302A" stroke={C.ink} strokeWidth={6} />
      <Txt x={luoyang.x} y={luoyang.y + 70} size={46}>LUOYANG</Txt>
      <Txt x={luoyang.x} y={luoyang.y + 110} size={30} weight={800} fill="#6B4A24">la capitale (la jarre)</Txt>
      {/* Longxi : ondes du séisme */}
      {quake > 0 && [0, 1, 2].map((i) => {
        const r = 30 + ((frame * 3 + i * 40) % 120);
        return <circle key={i} cx={longxi.x} cy={longxi.y} r={r} fill="none" stroke="#B5302A" strokeWidth={6} opacity={1 - r / 150} />;
      })}
      {quake > 0 && <path d={`M ${longxi.x - 30} ${longxi.y - 20} l 20 16 l -12 10 l 24 18`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />}
      <circle cx={longxi.x} cy={longxi.y} r={18} fill="#2A1D17" />
      {quake > 0 && <Txt x={longxi.x} y={longxi.y - 60} size={50} fill="#B5302A">LONGXI</Txt>}
      {/* distance */}
      {dist > 0 && (
        <g>
          <path d={`M ${luoyang.x - 30} ${luoyang.y - 10} L ${luoyang.x - 30 - (luoyang.x - longxi.x - 60) * Math.min(1, dist)} ${luoyang.y - 10 - (luoyang.y - longxi.y) * Math.min(1, dist)}`} stroke={C.ink} strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" />
          {dist >= 1 && <Txt x={530} y={1040} size={44} fill={C.ink}>des centaines de km</Txt>}
        </g>
      )}
    </Svg>
  );
};

// --- 3. La coupe : un pendule à l'intérieur, des leviers vers les dragons
export const Coupe: React.FC<{ swing: number; open: number; fall: number; labels: number }> = ({ swing, open, fall, labels }) => {
  const top = { x: 540, y: 420 };
  const len = 520;
  const ang = (swing * 14 * Math.PI) / 180;
  const bob = { x: top.x + Math.sin(ang) * len, y: top.y + Math.cos(ang) * len };
  const line = '#EAF4FF';
  const jawR = { x: 880, y: 640 };
  const ballY = 680 + fall * fall * 520;
  return (
    <Svg bg="#1F4E7A">
      {Array.from({ length: 28 }, (_, i) => <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={1920} stroke="#FFFFFF" strokeOpacity={0.07} strokeWidth={2} />)}
      {Array.from({ length: 48 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 40} x2={1080} y2={i * 40} stroke="#FFFFFF" strokeOpacity={0.07} strokeWidth={2} />)}
      <Txt x={540} y={200} size={56} fill={line}>VUE EN COUPE</Txt>
      {/* paroi de la jarre */}
      <path d="M 200 1250 L 200 1210 L 170 1190 C 150 980 150 640 170 470 L 200 450 C 200 330 360 270 540 266 C 720 270 880 330 880 450 L 910 470 C 930 640 930 980 910 1190 L 880 1210 L 880 1250 Z" fill="none" stroke={line} strokeWidth={8} strokeLinejoin="round" />
      {/* dragon de gauche (fermé) et de droite (s'ouvre) */}
      <path d="M 170 620 l -80 -10 l -20 40 l 60 30 Z" fill="none" stroke={line} strokeWidth={6} />
      <circle cx={92} cy={660} r={20} fill="#E8C35A" />
      <path d={`M 910 620 l 80 -10 l 20 ${40 + open * 30} l -60 ${30 - open * 10} Z`} fill="none" stroke={line} strokeWidth={6} />
      {fall <= 0 ? <circle cx={988} cy={660} r={20} fill="#E8C35A" /> : <circle cx={988} cy={ballY} r={20} fill="#E8C35A" />}
      {/* crapauds */}
      <path d="M 40 1250 q 50 -70 100 0 Z M 940 1250 q 50 -70 100 0 Z" fill="none" stroke={line} strokeWidth={6} />
      {fall >= 1 && <circle cx={990} cy={1212} r={20} fill="#E8C35A" />}
      {/* pendule */}
      <circle cx={top.x} cy={top.y} r={12} fill={line} />
      <line x1={top.x} y1={top.y} x2={bob.x} y2={bob.y} stroke={line} strokeWidth={8} />
      <circle cx={bob.x} cy={bob.y} r={70} fill="#E8C35A" stroke={line} strokeWidth={6} />
      {/* leviers : un bras par dragon, celui de droite poussé par le pendule */}
      <line x1={bob.x - 70} y1={bob.y - 40} x2={175} y2={640} stroke={line} strokeWidth={5} strokeDasharray="14 10" />
      <line x1={bob.x + 70} y1={bob.y - 40} x2={jawR.x + 25} y2={jawR.y - 10 + open * 20} stroke={swing > 0.5 ? '#E8C35A' : line} strokeWidth={swing > 0.5 ? 9 : 5} strokeDasharray={swing > 0.5 ? undefined : '14 10'} />
      {labels > 0 && (
        <g opacity={Math.min(1, labels)}>
          <Txt x={bob.x} y={bob.y + 130} size={44} fill="#E8C35A">PENDULE</Txt>
          <Txt x={360} y={600} size={34} fill={line}>levier</Txt>
          <Txt x={540} y={1380} size={36} fill={line} opacity={0.85}>(reconstitution supposée)</Txt>
        </g>
      )}
    </Svg>
  );
};

// --- 4. La porte du palais et le messager au galop
export const Horse: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => {
  const t = frame / 3;
  const leg = (ph: number) => Math.sin(t + ph) * 34;
  return (
    <g transform={`translate(${x} ${y + Math.abs(Math.sin(t)) * -14})`}>
      {[[-90, 0], [-60, Math.PI], [80, Math.PI / 2], [110, Math.PI * 1.5]].map(([lx, ph], i) => (
        <line key={i} x1={lx} y1={-60} x2={lx + leg(ph as number)} y2={60} stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
      ))}
      <ellipse cx={0} cy={-90} rx={150} ry={70} fill="#8A5A2C" stroke={C.ink} strokeWidth={8} />
      <path d="M 110 -120 L 170 -230 L 230 -210 L 200 -170 L 150 -90 Z" fill="#8A5A2C" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <ellipse cx={220} cy={-214} rx={44} ry={26} fill="#8A5A2C" stroke={C.ink} strokeWidth={7} />
      <circle cx={214} cy={-224} r={6} fill={C.ink} />
      <path d="M 120 -150 Q 150 -230 186 -236" fill="none" stroke="#2A1D17" strokeWidth={18} strokeLinecap="round" />
      <path d={`M -150 -100 Q -210 ${-100 + Math.sin(t) * 20} -230 -40`} fill="none" stroke="#2A1D17" strokeWidth={18} strokeLinecap="round" />
      <rect x={-50} y={-170} width={110} height={30} rx={10} fill="#B5302A" stroke={C.ink} strokeWidth={5} />
    </g>
  );
};

export const Porte: React.FC<{ ride: number; frame: number }> = ({ ride, frame }) => {
  const hx = -260 + ride * 760;
  const look = LOOKS.messager;
  return (
    <Svg bg="#F3D9A4">
      <defs>
        <linearGradient id="porte-ciel" x1="0" y1="0" x2="0" y2="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8EC3DE" />
          <stop offset="1" stopColor="#F6E4B8" />
        </linearGradient>
      </defs>
      <rect width={1080} height={900} fill="url(#porte-ciel)" />
      {/* rempart et tour de porte */}
      <rect x={0} y={560} width={1080} height={360} fill="#9A7A5A" stroke={C.ink} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 96} y={530} width={60} height={40} fill="#9A7A5A" stroke={C.ink} strokeWidth={5} />)}
      <rect x={720} y={420} width={300} height={500} fill="#A0261E" stroke={C.ink} strokeWidth={8} />
      <path d="M 680 430 L 1060 430 L 1000 330 L 740 330 Z" fill="#3A1A12" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 700 330 Q 870 290 1040 330" fill="none" stroke="#3A1A12" strokeWidth={16} strokeLinecap="round" />
      <path d="M 800 920 L 800 700 Q 870 620 940 700 L 940 920 Z" fill="#2A1A10" stroke={C.ink} strokeWidth={6} />
      {/* route */}
      <rect x={0} y={920} width={1080} height={1000} fill="#C9A26A" />
      <path d="M 0 1100 Q 500 1060 1080 1120" fill="none" stroke="#A9814E" strokeWidth={10} opacity={0.6} />
      {/* poussière derrière le cheval */}
      {[0, 1, 2, 3, 4].map((i) => {
        const r = 50 + i * 26 + (frame % 8) * 2;
        return <circle key={i} cx={hx - 230 - i * 70} cy={1150 - i * 18} r={r} fill="#E8D9B0" opacity={0.75 - i * 0.12} />;
      })}
      <Horse x={hx} y={1180} frame={frame} />
      <Bean x={hx + 10} y={1080} scale={0.55} rotate={-12} body={look.body} outfit={look.outfit} hair={look.hair} expr="choc" look={{ x: 10, y: 0 }} bob={breathe(frame, 4)} blink={blinking(frame, 4)} hands={{ l: { x: hx + 210, y: 960 }, r: { x: hx + 190, y: 980 } }} />
    </Svg>
  );
};

// --- 5. Le sismographe moderne : le tambour, l'aiguille, le tracé
export const Sismo: React.FC<{ frame: number; age: number }> = ({ frame, age }) => {
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = 160 + i * 12;
    const amp = i > 30 && i < 46 ? 120 * Math.sin(((i - 30) / 16) * Math.PI) : 10;
    pts.push(`${x},${760 + Math.sin(i * 1.9 + frame * 0.9) * amp}`);
  }
  return (
    <Svg bg="#DCE6EA">
      <rect x={0} y={1180} width={1080} height={740} fill="#9AA6AE" />
      {/* tambour enregistreur */}
      <rect x={120} y={560} width={840} height={420} rx={40} fill="#F4F1EA" stroke={C.ink} strokeWidth={10} />
      {[620, 700, 780, 860, 940].map((y) => <line key={y} x1={140} y1={y} x2={940} y2={y} stroke="#B5C4CC" strokeWidth={3} />)}
      <polyline points={pts.join(' ')} fill="none" stroke="#B5302A" strokeWidth={6} strokeLinejoin="round" />
      {/* aiguille */}
      <line x1={880} y1={400} x2={880} y2={760 + Math.sin(60 * 1.9 + frame * 0.9) * 10} stroke={C.ink} strokeWidth={10} />
      <rect x={820} y={360} width={120} height={60} rx={10} fill="#5A6670" stroke={C.ink} strokeWidth={6} />
      {/* socle */}
      <rect x={160} y={980} width={760} height={200} fill="#5A6670" stroke={C.ink} strokeWidth={8} />
      <Txt x={540} y={1100} size={52} fill="#F4F1EA">SISMOGRAPHE</Txt>
      {age > 0 && (
        <g transform={`translate(540 300) scale(${Math.min(1, age)}) rotate(-4)`}>
          <rect x={-300} y={-80} width={600} height={150} rx={20} fill="#F4EEDC" stroke={C.ink} strokeWidth={8} />
          <Txt x={0} y={22} size={80}>≈ 2 000 ANS</Txt>
        </g>
      )}
    </Svg>
  );
};
