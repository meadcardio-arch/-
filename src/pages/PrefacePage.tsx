import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Network } from 'lucide-react';
import { EXHIBITION_CATEGORIES, EXHIBITION_PREFACE } from '../data/exhibitionData';
import { Header } from '../components/Header';

const ORBIT_TICKS = Array.from({ length: 48 }, (_, i) => {
  const rad = (i * 7.5 * Math.PI) / 180;
  const isMajor = i % 4 === 0;
  const r1 = isMajor ? 390 : 398;
  const r2 = 410;
  return {
    i,
    isMajor,
    x1: 1080 + r1 * Math.cos(rad),
    y1: 380 + r1 * Math.sin(rad),
    x2: 1080 + r2 * Math.cos(rad),
    y2: 380 + r2 * Math.sin(rad),
  };
});

const PREFACE_STARS = Array.from({ length: 46 }, (_, i) => {
  const n = i + 1 + 91;
  const palette = ['#EAE3D2', '#CBB07A', '#C8C4BC', '#9FAEC2'];
  const rx = Math.abs(Math.sin(n * 19.31 + 42.17) * 38124.71) % 1;
  const ry = Math.abs(Math.sin(n * 73.11 + 11.83) * 29143.43) % 1;
  const rs = Math.abs(Math.sin(n * 31.77 + 63.12) * 19532.12) % 1;
  const rc = Math.abs(Math.sin(n * 53.91 + 7.45) * 21831.94) % 1;
  const rt = Math.abs(Math.sin(n * 41.29 + 15.61) * 16721.38) % 1;
  const rd = Math.abs(Math.sin(n * 83.47 + 29.04) * 31291.52) % 1;
  const isMajor = rs > 0.84;
  return {
    id: i,
    x: Math.round(rx * 1440 * 10) / 10,
    y: Math.round(ry * 820 * 10) / 10,
    r: isMajor ? 1.6 : rs > 0.45 ? 1.05 : 0.75,
    color: palette[Math.floor(rc * palette.length)],
    cross: rs > 0.88,
    min: isMajor ? 0.22 : 0.12,
    max: isMajor ? 0.92 : 0.68,
    dur: `${(2.8 + rt * 4.0).toFixed(2)}s`,
    delay: `${(rd * 5.2).toFixed(2)}s`,
  };
});

export function PrefacePage() {
  const navigate = useNavigate();

  const handleEnterNetwork = () => {
    navigate('/network');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0C0C0E] text-[#F2EFE9]">
      <Header />

      {/* Click-anywhere Obsidian Copperplate Preface Stage */}
      <motion.main
        initial={{ opacity: 0.45 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        onClick={handleEnterNetwork}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleEnterNetwork();
          }
        }}
        aria-label="点击页面任意位置进入《真实与谎言》神经网络图"
        className="flex-1 cursor-pointer group relative overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 68% 54% at 24% 20%, rgba(132, 163, 196, 0.08), transparent 65%), radial-gradient(ellipse 56% 50% at 78% 72%, rgba(200, 120, 104, 0.08), transparent 65%)',
        }}
      >
        {/* Subtle Bronze Astronomical Chart Linework */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
        >
          <g fill="none">
            <circle cx="1080" cy="380" r="240" stroke="#2D2D36" strokeWidth="0.9" strokeDasharray="3 6" />
            <circle cx="1080" cy="380" r="410" stroke="#4D4539" strokeWidth="1" strokeOpacity="0.65" />
            <circle cx="1080" cy="380" r="560" stroke="#26262E" strokeWidth="0.8" strokeDasharray="5 7" />
            <ellipse
              cx="1080"
              cy="380"
              rx="490"
              ry="210"
              transform="rotate(-18 1080 380)"
              stroke="#756850"
              strokeWidth="0.85"
              strokeOpacity="0.42"
            />
            <line x1="1080" y1="0" x2="1080" y2="820" stroke="#282830" strokeWidth="0.75" strokeOpacity="0.6" />
            <line x1="420" y1="380" x2="1440" y2="380" stroke="#282830" strokeWidth="0.75" strokeOpacity="0.6" />
            {ORBIT_TICKS.map((t) => (
              <line
                key={t.i}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.isMajor ? '#A79674' : '#363640'}
                strokeWidth={t.isMajor ? 1.1 : 0.75}
                strokeOpacity={t.isMajor ? 0.65 : 0.45}
              />
            ))}
          </g>
          {/* Twinkling Copperplate Star Points */}
          {PREFACE_STARS.map((star) => (
            <g
              key={`preface-star-${star.id}`}
              className="star-twinkle"
              style={
                {
                  '--star-min': star.min,
                  '--star-max': star.max,
                  '--star-dur': star.dur,
                  '--star-delay': star.delay,
                } as React.CSSProperties
              }
            >
              {star.cross && (
                <circle
                  cx={star.x}
                  cy={star.y}
                  r={star.r * 3.5}
                  fill={star.color}
                  fillOpacity="0.16"
                />
              )}
              <circle cx={star.x} cy={star.y} r={star.r} fill={star.color} />
              {star.cross && (
                <path
                  d={`M ${star.x - 5.5} ${star.y} L ${star.x + 5.5} ${star.y} M ${star.x} ${star.y - 5.5} L ${star.x} ${star.y + 5.5}`}
                  stroke={star.color}
                  strokeWidth="0.7"
                  strokeOpacity="0.7"
                />
              )}
            </g>
          ))}
        </svg>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 lg:py-16 space-y-12 relative z-10">
          {/* Top Index Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#282830] text-xs font-mono text-[#98958E]">
            <span>{EXHIBITION_PREFACE.edition}</span>
            <span className="inline-flex items-center gap-2 text-[#DC8E7E] font-medium">
              <Network className="w-3.5 h-3.5" aria-hidden="true" />
              <span>点击画面任意位置进入星象神经网络展厅 →</span>
            </span>
          </div>

          {/* Main Asymmetric Editorial Preface */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left 7 Columns: Title & Curatorial Preface */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <div className="font-mono text-xs tracking-wider text-[#98958E]">
                  {EXHIBITION_PREFACE.englishTitle}
                </div>
                <h1
                  className="font-display font-semibold tracking-[-0.03em] leading-[1.04] text-[#F2EFE9]"
                  style={{ fontSize: 'clamp(2.75rem, 6vw, 5.25rem)' }}
                >
                  {EXHIBITION_PREFACE.title}
                </h1>
                <p className="text-lg sm:text-xl font-medium text-[#DCD8CF] leading-snug max-w-[42ch]">
                  {EXHIBITION_PREFACE.subtitle}
                </p>
              </div>

              {/* Preface Essay */}
              <div className="space-y-5 pt-6 border-t border-[#282830]">
                <div className="font-mono text-xs uppercase tracking-widest text-[#98958E]">
                  展览序言 / PREFACE
                </div>
                <div className="space-y-4 text-[15px] sm:text-base leading-[1.85] text-[#D6D2CA] max-w-[64ch]">
                  {EXHIBITION_PREFACE.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
                <blockquote className="pt-4 border-t border-[#282830] text-sm font-serif-sc italic text-[#A8A49D]">
                  {EXHIBITION_PREFACE.quote}
                </blockquote>
              </div>

              <div className="pt-2">
                <span className="inline-flex items-center gap-3 px-6 py-3.5 bg-[#151519] text-[#F2EFE9] border border-[#34343D] text-xs font-medium tracking-wide group-hover:bg-[#C86D5B] group-hover:border-[#C86D5B] group-hover:text-[#0C0C0E] transition-colors duration-200 shadow-[0_10px_28px_rgba(0,0,0,0.55)]">
                  <span>点击任意位置，进入星象神经网络图</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>

            {/* Right 5 Columns: 4 Categories Architecture Preview */}
            <div className="lg:col-span-5 space-y-6">
              <div className="border border-[#2A2A32] bg-[#141418]/92 backdrop-blur-xs p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-[#26262E] pb-4">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#98958E]">
                    星图结构 · 从核心主题辐射
                  </span>
                  <span className="font-mono text-xs text-[#DC8E7E]">4 大策展星群</span>
                </div>

                <div className="space-y-4">
                  {EXHIBITION_CATEGORIES.map((cat) => (
                    <div
                      key={cat.id}
                      className="pb-4 border-b border-[#222229] last:border-b-0 last:pb-0 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="font-mono text-[11px] font-medium"
                          style={{ color: cat.accentColor }}
                        >
                          {cat.code}｜{cat.title}
                        </span>
                        <span className="font-mono text-[10px] text-[#86837C]">
                          {cat.englishTitle}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#ABA79F]">
                        {cat.description}
                      </p>
                      <div className="font-mono text-[11px] text-[#86837C]">
                        {cat.subtitle}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Archival Lead Plate Preview */}
              <div className="grid grid-cols-3 gap-3">
                <div className="border border-[#2A2A32] bg-[#141418] overflow-hidden aspect-[4/3]">
                  <img
                    src="/assets/exhibition/fauna_centaur_field.jpg"
                    alt="Fauna 档案图版"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-95 group-hover:opacity-100 transition-opacity duration-300"
                  />
                </div>
                <div className="border border-[#2A2A32] bg-[#141418] overflow-hidden aspect-[4/3]">
                  <img
                    src="/assets/exhibition/fontcuberta_sputnik.jpg"
                    alt="Sputnik 宇航员肖像"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-95 group-hover:opacity-100 transition-opacity duration-300"
                  />
                </div>
                <div className="border border-[#2A2A32] bg-[#141418] overflow-hidden aspect-[4/3]">
                  <img
                    src="/assets/exhibition/bigdada_still_zuckerberg.jpg"
                    alt="Big Dada 合成影像"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-95 group-hover:opacity-100 transition-opacity duration-300"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.main>
    </div>
  );
}
