import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const C = {
  bg: '#0f172a',
  wall: '#64748b',
  door: '#f59e0b',
  frame: '#38bdf8',
  pin: '#e2e8f0',
  text: '#f8fafc',
  accent: '#f43f5e',
};
const FONT = 'system-ui, -apple-system, Segoe UI, sans-serif';

// ---------- Komponen bantu ----------

const Caption: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, 15], [0, 1], {extrapolateRight: 'clamp'});
  const y = interpolate(f, [0, 15], [30, 0], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        bottom: 300, // sisakan ruang untuk UI Shorts
        textAlign: 'center',
        fontFamily: FONT,
        fontSize: 58,
        fontWeight: 800,
        lineHeight: 1.25,
        color: C.text,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      {text}
    </div>
  );
};

const Label: React.FC<{
  x: number;
  y: number;
  text: string;
  color?: string;
  delay?: number;
  anchor?: 'start' | 'middle' | 'end';
}> = ({x, y, text, color = C.text, delay = 0, anchor = 'middle'}) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [delay, delay + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <text
      x={x}
      y={y}
      fill={color}
      opacity={opacity}
      textAnchor={anchor}
      fontFamily={FONT}
      fontSize={42}
      fontWeight={700}
    >
      {text}
    </text>
  );
};

// ---------- Adegan 1: Hook (90 frame / 3 detik) ----------

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 10}});
  const swing = Math.sin(f / 8) * 12;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div
        style={{
          fontSize: 260,
          transform: `rotate(${swing}deg) scale(${s})`,
          marginBottom: 40,
        }}
      >
        🚪
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 88,
          fontWeight: 900,
          color: C.text,
          textAlign: 'center',
          padding: '0 70px',
          lineHeight: 1.2,
          transform: `scale(${s})`,
        }}
      >
        Kenapa pintu bisa <span style={{color: C.door}}>berputar</span> tanpa
        lepas?
      </div>
    </AbsoluteFill>
  );
};

// ---------- Adegan 2: Bagian-bagian engsel (150 frame / 5 detik) ----------

const Parts: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = (delay: number) =>
    spring({frame: f - delay, fps, config: {damping: 14}});

  const tabOffset = interpolate(sp(0), [0, 1], [320, 0]);
  const pinDrop = interpolate(sp(55), [0, 1], [-520, 0]);

  const cx = 540;
  const top = 720;
  const kh = 90; // tinggi satu knuckle
  const n = 5;

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        {/* Tab (daun) tiap knuckle: kiri = kusen, kanan = pintu */}
        {Array.from({length: n}).map((_, i) => {
          const isFrame = i % 2 === 0;
          const y = top + i * kh;
          return (
            <rect
              key={`tab-${i}`}
              x={isFrame ? cx - 45 - 300 - tabOffset : cx + 45 + tabOffset}
              y={y}
              width={300}
              height={kh - 6}
              rx={10}
              fill={isFrame ? C.frame : C.door}
              opacity={0.9}
            />
          );
        })}
        {/* Knuckle (silinder) */}
        {Array.from({length: n}).map((_, i) => (
          <rect
            key={`k-${i}`}
            x={cx - 45}
            y={top + i * kh}
            width={90}
            height={kh - 6}
            rx={16}
            fill={i % 2 === 0 ? C.frame : C.door}
            stroke={C.bg}
            strokeWidth={4}
          />
        ))}
        {/* Pin jatuh dari atas */}
        <rect
          x={cx - 13}
          y={top - 70 + pinDrop}
          width={26}
          height={n * kh + 140}
          rx={13}
          fill={C.pin}
        />

        <Label x={cx - 190} y={top - 50} text="Daun kusen" color={C.frame} delay={40} />
        <Label x={cx + 190} y={top - 50} text="Daun pintu" color={C.door} delay={50} />
        <Label x={cx} y={top + n * kh + 70} text="Knuckle bergantian" delay={90} />
        <Label x={cx} y={top - 130} text="Pin (poros)" color={C.pin} delay={100} />
      </svg>
      <Caption text="Engsel = dua daun logam + silinder bergantian + satu pin di tengah" />
    </AbsoluteFill>
  );
};

// ---------- Adegan 3: Pintu berayun (tampak atas) (240 frame / 8 detik) ----------

const Swing: React.FC = () => {
  const f = useCurrentFrame();
  const angle = interpolate(f, [30, 110, 140, 220], [0, 85, 85, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const px = 400;
  const py = 880;
  const len = 560;
  const rad = (angle * Math.PI) / 180;
  const endX = px + len * Math.cos(rad);
  const endY = py + len * Math.sin(rad);
  const pulse = 1 + Math.sin(f / 6) * 0.12;

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        {/* Dinding / kusen: diam */}
        <rect x={60} y={py - 25} width={px - 60} height={50} fill={C.wall} rx={6} />
        {/* Jejak lintasan pintu */}
        {angle > 1 && (
          <path
            d={`M ${px + len} ${py} A ${len} ${len} 0 0 1 ${endX} ${endY}`}
            stroke={C.accent}
            strokeWidth={5}
            strokeDasharray="14 14"
            fill="none"
          />
        )}
        {/* Pintu: berputar mengelilingi titik engsel */}
        <g transform={`rotate(${angle} ${px} ${py})`}>
          <rect x={px} y={py - 20} width={len} height={40} rx={8} fill={C.door} />
        </g>
        {/* Engsel */}
        <circle cx={px} cy={py} r={44 * pulse} fill="none" stroke={C.pin} strokeWidth={4} opacity={0.6} />
        <circle cx={px} cy={py} r={26} fill={C.pin} stroke={C.bg} strokeWidth={6} />

        <Label x={160} y={py - 60} text="Kusen (diam)" color={C.wall} delay={10} />
        <Label x={px} y={py - 90} text="Engsel = titik putar" color={C.pin} delay={20} />
        <Label x={px + 300} y={py - 60} text="Pintu" color={C.door} delay={30} />
      </svg>
      <Caption text="Pintu hanya bisa bergerak melingkar di sekitar satu titik: engsel" />
    </AbsoluteFill>
  );
};

// ---------- Adegan 4: Di dalam engsel (150 frame / 5 detik) ----------

const Inside: React.FC = () => {
  const f = useCurrentFrame();
  const angle = interpolate(f, [20, 70, 90, 140], [0, 90, 90, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cx = 540;
  const cy = 860;

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        {/* Sisi kusen: diam */}
        <rect x={cx - 470} y={cy - 30} width={470} height={60} rx={10} fill={C.frame} />
        <circle cx={cx} cy={cy} r={140} fill="none" stroke={C.frame} strokeWidth={34} />

        {/* Sisi pintu: berputar */}
        <g transform={`rotate(${angle} ${cx} ${cy})`}>
          <rect x={cx} y={cy - 30} width={470} height={60} rx={10} fill={C.door} />
          <circle cx={cx} cy={cy} r={88} fill="none" stroke={C.door} strokeWidth={34} />
          <circle cx={cx + 88} cy={cy} r={9} fill={C.bg} />
        </g>

        {/* Pin di tengah: tidak ikut berputar */}
        <circle cx={cx} cy={cy} r={38} fill={C.pin} stroke={C.bg} strokeWidth={6} />

        <Label x={cx - 235} y={cy - 70} text="Diam" color={C.frame} delay={10} />
        <Label x={cx + 235} y={cy + 110} text="Berputar" color={C.door} delay={25} />
        <Label x={cx} y={cy + 260} text="Pin = poros" color={C.pin} delay={40} />
        <Label x={cx} y={cy + 320} text="(ilustrasi disederhanakan)" color={C.wall} delay={60} />
      </svg>
      <Caption text="Satu sisi menempel di kusen, sisi lain berputar mengelilingi pin" />
    </AbsoluteFill>
  );
};

// ---------- Adegan 5: Penutup (90 frame / 3 detik) ----------

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 84,
          fontWeight: 900,
          color: C.text,
          textAlign: 'center',
          padding: '0 70px',
          lineHeight: 1.25,
          transform: `scale(${s})`,
        }}
      >
        Sederhana, tapi{' '}
        <span style={{color: C.door}}>jenius</span> ✨
        <div style={{fontSize: 52, marginTop: 50, color: C.frame, fontWeight: 700}}>
          Follow untuk fakta teknik lainnya
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Komposisi utama ----------

export const HingeVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Sequence from={0} durationInFrames={90}>
        <Hook />
      </Sequence>
      <Sequence from={90} durationInFrames={150}>
        <Parts />
      </Sequence>
      <Sequence from={240} durationInFrames={240}>
        <Swing />
      </Sequence>
      <Sequence from={480} durationInFrames={150}>
        <Inside />
      </Sequence>
      <Sequence from={630} durationInFrames={90}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
