import React from 'react';
import type { SlideVisualType } from '../types/curriculum';
import type { SlideVisualStyle } from '../types/theme';

interface SlideVisualSvgProps {
  type: SlideVisualType;
  label: string;
  visualStyle?: SlideVisualStyle;
  accentColor?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

/**
 * Renders animated, publication-grade scientific SVG diagrams tailored to each KHTN slide type
 * supporting 3 selectable visual styles: glossy3d, textbook, and chalkboard.
 */
export const SlideVisualSvg: React.FC<SlideVisualSvgProps> = ({
  type,
  label,
  visualStyle = 'glossy3d',
  primaryColor = '#0F4C81',
  secondaryColor = '#00A896',
  accentColor = '#FF6B4A',
}) => {
  const isChalk = visualStyle === 'chalkboard';
  const isGlossy = visualStyle === 'glossy3d';

  const bg = isChalk ? '#1c2b22' : '#f0f7fc';
  const strokeMain = isChalk ? '#e2f1e7' : primaryColor;
  const strokeSub = isChalk ? '#a7d7b8' : secondaryColor;
  const ink = isChalk ? '#f1f5f2' : '#0f172a';
  const inkMuted = isChalk ? '#b8d4c1' : '#475569';
  const dashAttr = isChalk ? '5 4' : undefined;
  const pFill = isChalk ? 'none' : isGlossy ? 'url(#svGradPrimary)' : primaryColor;
  const sFill = isChalk ? 'none' : isGlossy ? 'url(#svGradSecondary)' : secondaryColor;
  const aFill = isChalk ? '#facc15' : accentColor;

  const sharedDefs = (
    <defs>
      <linearGradient id="svGradPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={primaryColor} stopOpacity="0.95" />
        <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id="svGradSecondary" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.9" />
        <stop offset="100%" stopColor={primaryColor} stopOpacity="0.72" />
      </linearGradient>
      <radialGradient id="svGlossBall" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
        <stop offset="45%" stopColor={primaryColor} />
        <stop offset="100%" stopColor="#0f172a" stopOpacity="0.9" />
      </radialGradient>
      <linearGradient id="svPhGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#dc2626" />
        <stop offset="28%" stopColor="#f59e0b" />
        <stop offset="50%" stopColor="#22c55e" />
        <stop offset="75%" stopColor="#0ea5e9" />
        <stop offset="100%" stopColor="#7c3aed" />
      </linearGradient>
      <marker id="svArr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 0 0 L 10 5 L 0 10 z" fill={aFill} />
      </marker>
    </defs>
  );

  const renderChalkFrame = () =>
    isChalk ? (
      <rect x="6" y="6" width="348" height="228" rx="10" fill="none" stroke="#8ab89a" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="8 6" />
    ) : null;

  switch (type) {
    case 'atom_bohr':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          <circle cx="180" cy="120" r="88" fill="none" stroke={strokeMain} strokeWidth="1.8" strokeDasharray="6 4" />
          <circle cx="180" cy="120" r="54" fill="none" stroke={strokeSub} strokeWidth="1.8" strokeDasharray={dashAttr} />
          <circle
            cx="180"
            cy="120"
            r="22"
            fill={isChalk ? 'none' : aFill}
            stroke={aFill}
            strokeWidth="2.5"
            className="anim-spark"
          />
          <text x="180" y="125" textAnchor="middle" fill={isChalk ? '#facc15' : '#fff'} fontSize="13" fontWeight="700">
            +8
          </text>
          {/* Animated inner shell electrons */}
          <g className="anim-orbit">
            <circle cx="126" cy="120" r="7" fill={isChalk ? '#e2f1e7' : primaryColor} stroke="#fff" strokeWidth="1.5" />
            <circle cx="234" cy="120" r="7" fill={isChalk ? '#e2f1e7' : primaryColor} stroke="#fff" strokeWidth="1.5" />
          </g>
          {/* Animated outer shell electrons */}
          <g className="anim-orbit-slow">
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <circle
                  key={deg}
                  cx={180 + 88 * Math.cos(rad)}
                  cy={120 + 88 * Math.sin(rad)}
                  r="6.5"
                  fill={isChalk ? '#a7d7b8' : secondaryColor}
                  stroke={isChalk ? '#1c2b22' : '#fff'}
                  strokeWidth="1.5"
                />
              );
            })}
          </g>
          <text x="180" y="226" textAnchor="middle" fill={inkMuted} fontSize="11" fontWeight="600">
            Mô hình Rutherford – Bohr (Electron quay quanh hạt nhân)
          </text>
        </svg>
      );

    case 'phase_states':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          {/* Solid */}
          <rect x="24" y="64" width="84" height="84" rx="10" fill={isChalk ? 'none' : '#dbeafe'} stroke={strokeMain} strokeWidth="2" strokeDasharray={dashAttr} />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <circle key={`${r}-${c}`} cx={46 + c * 20} cy={86 + r * 20} r="7" fill={isChalk ? '#e2f1e7' : primaryColor} />
            ))
          )}
          <text x="66" y="168" textAnchor="middle" fill={ink} fontSize="12" fontWeight="700">Thể Rắn</text>
          {/* Liquid */}
          <rect x="138" y="64" width="84" height="84" rx="10" fill={isChalk ? 'none' : '#e0f2fe'} stroke={strokeSub} strokeWidth="2" strokeDasharray={dashAttr} />
          <g className="anim-float">
            {[[158, 130], [180, 132], [202, 126], [166, 110], [190, 112], [176, 94], [198, 96]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="7" fill={isChalk ? '#a7d7b8' : secondaryColor} />
            ))}
          </g>
          <text x="180" y="168" textAnchor="middle" fill={ink} fontSize="12" fontWeight="700">Thể Lỏng</text>
          {/* Gas */}
          <rect x="252" y="64" width="84" height="84" rx="10" fill={isChalk ? 'none' : '#f8fafc'} stroke={strokeMain} strokeWidth="2" strokeDasharray={dashAttr} />
          {[[270, 122], [312, 116], [288, 134], [320, 130], [268, 134]].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="6"
              fill={isChalk ? '#facc15' : accentColor}
              className="anim-bubble"
              style={{ animationDelay: `${i * 0.45}s` }}
            />
          ))}
          <text x="294" y="168" textAnchor="middle" fill={ink} fontSize="12" fontWeight="700">Thể Khí</text>
          {/* Mechanism Arrows */}
          <path d="M112 98 L134 98" stroke={aFill} strokeWidth="2.5" className="anim-arrow-dash" markerEnd="url(#svArr)" />
          <path d="M226 98 L248 98" stroke={aFill} strokeWidth="2.5" className="anim-arrow-dash" markerEnd="url(#svArr)" />
          <text x="180" y="38" textAnchor="middle" fill={aFill} fontSize="11" fontWeight="700">
            Tăng nhiệt (+Q) → Nóng chảy → Bay hơi
          </text>
          <text x="180" y="206" textAnchor="middle" fill={inkMuted} fontSize="11" fontWeight="600">
            Giảm nhiệt (−Q) ← Đông đặc ← Ngưng tụ
          </text>
        </svg>
      );

    case 'periodic_grid':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2, 3, 4, 5, 6, 7].map((c) => {
              const fill = isChalk
                ? 'none'
                : c < 5
                  ? primaryColor
                  : c < 7
                    ? accentColor
                    : secondaryColor;
              const stroke = isChalk
                ? c < 5 ? '#e2f1e7' : c < 7 ? '#facc15' : '#a7d7b8'
                : 'none';
              return (
                <rect
                  key={`${r}-${c}`}
                  x={36 + c * 36}
                  y={34 + r * 30}
                  width="30"
                  height="24"
                  rx="4"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="1.5"
                  opacity={isChalk ? 0.9 : 0.72 + r * 0.06}
                  className={c === 7 && r === 1 ? 'anim-spark' : undefined}
                />
              );
            })
          )}
          <rect x="44" y="198" width="12" height="12" rx="2" fill={isChalk ? '#e2f1e7' : primaryColor} />
          <text x="62" y="208" fontSize="11" fill={ink}>Kim loại</text>
          <rect x="136" y="198" width="12" height="12" rx="2" fill={isChalk ? '#facc15' : accentColor} />
          <text x="154" y="208" fontSize="11" fill={ink}>Phi kim</text>
          <rect x="228" y="198" width="12" height="12" rx="2" fill={isChalk ? '#a7d7b8' : secondaryColor} />
          <text x="246" y="208" fontSize="11" fill={ink}>Khí hiếm (VIIIA)</text>
        </svg>
      );

    case 'bond_diagram':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          <circle cx="115" cy="118" r="54" fill="none" stroke={aFill} strokeWidth="2.2" strokeDasharray={dashAttr} />
          <circle cx="115" cy="118" r="23" fill={isChalk ? 'none' : aFill} stroke={aFill} strokeWidth="2.5" />
          <text x="115" y="123" textAnchor="middle" fill={isChalk ? '#facc15' : '#fff'} fontSize="13" fontWeight="700">
            Na⁺
          </text>
          <circle cx="245" cy="118" r="60" fill="none" stroke={strokeSub} strokeWidth="2.2" strokeDasharray={dashAttr} />
          <circle cx="245" cy="118" r="24" fill={isChalk ? 'none' : sFill} stroke={strokeSub} strokeWidth="2.5" />
          <text x="245" y="123" textAnchor="middle" fill={isChalk ? '#a7d7b8' : '#fff'} fontSize="13" fontWeight="700">
            Cl⁻
          </text>
          <path d="M135 66 Q180 28 220 66" fill="none" stroke={strokeMain} strokeWidth="2.5" className="anim-arrow-dash" markerEnd="url(#svArr)" />
          <circle cx="180" cy="48" r="7" fill={isChalk ? '#e2f1e7' : primaryColor} className="anim-spark" />
          <text x="180" y="34" textAnchor="middle" fill={strokeMain} fontSize="11" fontWeight="700">
            Nhường 1e⁻
          </text>
          <text x="180" y="210" textAnchor="middle" fill={ink} fontSize="12" fontWeight="700">
            Lực hút tĩnh điện tạo tinh thể ion NaCl
          </text>
        </svg>
      );

    case 'ph_scale':
    case 'titration_setup':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          <text x="180" y="42" textAnchor="middle" fill={ink} fontSize="13" fontWeight="700">
            Thang đo độ pH chuyển màu động (1 – 14)
          </text>
          <rect
            x="28"
            y="76"
            width="304"
            height="36"
            rx="8"
            fill={isChalk ? 'none' : 'url(#svPhGrad)'}
            stroke={strokeMain}
            strokeWidth={isChalk ? 2.2 : 0}
            strokeDasharray={dashAttr}
          />
          <g className="anim-ph-marker">
            <polygon points="168,62 178,62 173,74" fill={isChalk ? '#facc15' : '#0f172a'} />
            <rect x="171" y="74" width="4" height="40" rx="2" fill={isChalk ? '#facc15' : '#ffffff'} opacity="0.92" />
          </g>
          {[1, 3, 5, 7, 9, 11, 14].map((v, i) => (
            <text key={v} x={38 + i * 47} y="134" textAnchor="middle" fill={ink} fontSize="12" fontWeight="700">
              {v}
            </text>
          ))}
          <text x="88" y="168" textAnchor="middle" fill={isChalk ? '#fca5a5' : '#dc2626'} fontSize="12" fontWeight="700">
            Môi trường Acid (&lt;7)
          </text>
          <text x="180" y="196" textAnchor="middle" fill={isChalk ? '#86efac' : '#16a34a'} fontSize="12" fontWeight="700">
            Trung tính (pH = 7)
          </text>
          <text x="272" y="168" textAnchor="middle" fill={isChalk ? '#c4b5fd' : '#7c3aed'} fontSize="12" fontWeight="700">
            Môi trường Base (&gt;7)
          </text>
        </svg>
      );

    case 'energy_profile':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          <line x1="48" y1="200" x2="328" y2="200" stroke={strokeMain} strokeWidth="2" />
          <line x1="48" y1="200" x2="48" y2="32" stroke={strokeMain} strokeWidth="2" />
          <path d="M58 100 L118 100 Q168 32 212 156 L310 156" fill="none" stroke={aFill} strokeWidth="3.5" className="anim-arrow-dash" />
          <line x1="118" y1="100" x2="212" y2="100" stroke={inkMuted} strokeDasharray="4 4" />
          <circle cx="166" cy="64" r="6" fill={aFill} className="anim-spark" />
          <text x="86" y="90" fontSize="11" fill={ink} fontWeight="600">Chất đầu</text>
          <text x="255" y="146" fontSize="11" fill={ink} fontWeight="600">Sản phẩm</text>
          <text x="218" y="128" fontSize="11" fill={aFill} fontWeight="700">ΔH &lt; 0 (Tỏa nhiệt)</text>
          <text x="186" y="224" textAnchor="middle" fontSize="11" fill={inkMuted}>Tiến trình phản ứng</text>
        </svg>
      );

    case 'separation_apparatus':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          <polygon points="120,42 240,42 188,118 172,118" fill={isChalk ? 'none' : '#dbeafe'} stroke={strokeMain} strokeWidth="2.5" strokeDasharray={dashAttr} />
          <polygon points="134,48 226,48 184,108 176,108" fill={isChalk ? 'none' : '#fefce8'} stroke={inkMuted} strokeWidth="1.5" />
          <circle cx="170" cy="84" r="4" fill={aFill} />
          <circle cx="190" cy="78" r="4" fill={aFill} />
          <circle cx="180" cy="96" r="4" fill={aFill} />
          <circle cx="180" cy="134" r="4.5" fill={strokeSub} className="anim-precip" />
          <circle cx="180" cy="148" r="4.5" fill={strokeSub} className="anim-precip" style={{ animationDelay: '1.1s' }} />
          <path d="M132 162 L132 206 L228 206 L228 162" fill="none" stroke={strokeMain} strokeWidth="2.5" />
          <rect x="135" y="176" width="90" height="27" fill={isChalk ? 'none' : secondaryColor} opacity={isChalk ? 1 : 0.4} stroke={strokeSub} strokeDasharray={dashAttr} />
          <text x="275" y="75" fontSize="11" fill={aFill} fontWeight="600">Cặn rắn</text>
          <text x="275" y="190" fontSize="11" fill={strokeSub} fontWeight="600">Dịch lọc trong</text>
        </svg>
      );

    case 'gas_evolution':
    case 'precipitate_beaker':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          <path d="M120 62 L120 198 L240 198 L240 62" fill="none" stroke={strokeMain} strokeWidth="3" strokeDasharray={dashAttr} />
          <rect
            x="123"
            y="106"
            width="114"
            height="89"
            fill={isChalk ? 'none' : type === 'precipitate_beaker' ? primaryColor : secondaryColor}
            opacity={isChalk ? 1 : 0.32}
          />
          {type === 'precipitate_beaker' ? (
            <>
              {[145, 165, 185, 205, 155, 195].map((x, i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={142}
                  r="5.5"
                  fill={isChalk ? '#facc15' : primaryColor}
                  className="anim-precip"
                  style={{ animationDelay: `${i * 0.4}s` }}
                />
              ))}
              <rect x="123" y="172" width="114" height="23" fill={isChalk ? 'none' : primaryColor} stroke={strokeMain} strokeWidth="1.5" />
              <text x="180" y="188" textAnchor="middle" fill={isChalk ? '#f1f5f2' : '#fff'} fontSize="11" fontWeight="700">
                Kết tủa lắng xuống ↓
              </text>
            </>
          ) : (
            <>
              <rect x="148" y="170" width="64" height="16" rx="3" fill={isChalk ? '#a7d7b8' : '#64748b'} />
              {[156, 174, 192, 165, 185, 202].map((x, i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={158}
                  r={4.5 + (i % 2) * 2}
                  fill={isChalk ? 'none' : '#fff'}
                  stroke={strokeMain}
                  strokeWidth="1.5"
                  className="anim-bubble"
                  style={{ animationDelay: `${i * 0.45}s` }}
                />
              ))}
              <text x="180" y="42" textAnchor="middle" fill={strokeMain} fontSize="12" fontWeight="700">
                Sủi bọt khí thoát ra ↑ (H₂ / CO₂)
              </text>
            </>
          )}
        </svg>
      );

    case 'organic_structure':
    case 'polymer_chain':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          <g className="anim-float">
            {type === 'polymer_chain' ? (
              <>
                {[0, 1, 2, 3, 4].map((i) => {
                  const x = 60 + i * 60;
                  const y = i % 2 === 0 ? 100 : 140;
                  const nx = 60 + (i + 1) * 60;
                  const ny = (i + 1) % 2 === 0 ? 100 : 140;
                  return (
                    <g key={i}>
                      {i < 4 && <line x1={x} y1={y} x2={nx} y2={ny} stroke={strokeMain} strokeWidth="4" strokeDasharray={dashAttr} />}
                      <circle cx={x} cy={y} r="16" fill={isChalk ? 'none' : isGlossy ? 'url(#svGlossBall)' : '#0f172a'} stroke={strokeMain} strokeWidth="2" />
                      <text x={x} y={y + 4} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">C</text>
                    </g>
                  );
                })}
                <text x="180" y="206" textAnchor="middle" fill={strokeMain} fontSize="12" fontWeight="700">
                  Mạch Carbon Polymer (−CH₂−CH₂−)ₙ
                </text>
              </>
            ) : (
              <>
                <line x1="130" y1="112" x2="230" y2="112" stroke={strokeMain} strokeWidth="5" />
                <line x1="130" y1="128" x2="230" y2="128" stroke={strokeMain} strokeWidth="5" />
                <line x1="130" y1="120" x2="72" y2="66" stroke={strokeSub} strokeWidth="4" />
                <line x1="130" y1="120" x2="72" y2="174" stroke={strokeSub} strokeWidth="4" />
                <line x1="230" y1="120" x2="288" y2="66" stroke={strokeSub} strokeWidth="4" />
                <line x1="230" y1="120" x2="288" y2="174" stroke={strokeSub} strokeWidth="4" />
                <circle cx="130" cy="120" r="24" fill={isChalk ? 'none' : isGlossy ? 'url(#svGlossBall)' : '#0f172a'} stroke={strokeMain} strokeWidth="2" />
                <circle cx="230" cy="120" r="24" fill={isChalk ? 'none' : isGlossy ? 'url(#svGlossBall)' : '#0f172a'} stroke={strokeMain} strokeWidth="2" />
                <text x="130" y="125" textAnchor="middle" fill="#fff" fontWeight="700">C</text>
                <text x="230" y="125" textAnchor="middle" fill="#fff" fontWeight="700">C</text>
                {[[72, 66], [72, 174], [288, 66], [288, 174]].map(([x, y], i) => (
                  <g key={i}>
                    <circle cx={x} cy={y} r="15" fill={isChalk ? 'none' : '#e2e8f0'} stroke={strokeMain} strokeWidth="2" />
                    <text x={x} y={y + 4} textAnchor="middle" fill={ink} fontSize="11" fontWeight="700">H</text>
                  </g>
                ))}
                <text x="180" y="212" textAnchor="middle" fill={strokeMain} fontSize="12" fontWeight="700">
                  Liên kết đôi C=C phẳng (Ethylene)
                </text>
              </>
            )}
          </g>
        </svg>
      );

    case 'metal_series':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          {['Mg', 'Zn', 'Fe', '(H)', 'Cu', 'Ag', 'Au'].map((sym, i) => {
            const h = 135 - i * 16;
            const isH = sym === '(H)';
            return (
              <g key={sym}>
                <rect
                  x={32 + i * 44}
                  y={185 - h}
                  width="34"
                  height={h}
                  rx="5"
                  fill={isChalk ? 'none' : isH ? aFill : i < 3 ? pFill : '#64748b'}
                  stroke={isH ? aFill : strokeMain}
                  strokeWidth={isChalk ? 2 : 0}
                  className={isH ? 'anim-spark' : undefined}
                />
                <text x={49 + i * 44} y="206" textAnchor="middle" fontSize="11" fontWeight="700" fill={ink}>
                  {sym}
                </text>
              </g>
            );
          })}
          <text x="180" y="28" textAnchor="middle" fill={strokeMain} fontSize="12" fontWeight="700">
            Chiều giảm dần mức độ hoạt động hóa học →
          </text>
        </svg>
      );

    case 'mindmap':
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          <line x1="180" y1="120" x2="78" y2="62" stroke={strokeMain} strokeWidth="2.5" className="anim-arrow-dash" />
          <line x1="180" y1="120" x2="282" y2="62" stroke={strokeSub} strokeWidth="2.5" className="anim-arrow-dash" />
          <line x1="180" y1="120" x2="78" y2="178" stroke={strokeSub} strokeWidth="2.5" className="anim-arrow-dash" />
          <line x1="180" y1="120" x2="282" y2="178" stroke={aFill} strokeWidth="2.5" className="anim-arrow-dash" />
          <ellipse cx="180" cy="120" rx="58" ry="28" fill={isChalk ? 'none' : pFill} stroke={strokeMain} strokeWidth="2.5" />
          <text x="180" y="124" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">
            Trọng tâm
          </text>
          {[[78, 62, 'Khái niệm'], [282, 62, 'Tính chất'], [78, 178, 'Lab 3D'], [282, 178, 'Ứng dụng']].map(([x, y, t]) => (
            <g key={String(t)} className="anim-float">
              <rect x={Number(x) - 44} y={Number(y) - 16} width="88" height="32" rx="8" fill={isChalk ? '#1c2b22' : '#fff'} stroke={strokeMain} strokeWidth="2" strokeDasharray={dashAttr} />
              <text x={Number(x)} y={Number(y) + 4} textAnchor="middle" fill={ink} fontSize="11" fontWeight="600">
                {t}
              </text>
            </g>
          ))}
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 360 240" className="h-full w-full" role="img" aria-label={label}>
          {sharedDefs}
          <rect width="360" height="240" rx="12" fill={bg} />
          {renderChalkFrame()}
          <circle cx="180" cy="112" r="64" fill={isChalk ? 'none' : '#e0f2fe'} stroke={strokeSub} strokeWidth="2" strokeDasharray={dashAttr} />
          <g className="anim-orbit-slow" style={{ transformOrigin: '180px 112px' }}>
            <polygon
              points="180,68 218,90 218,134 180,156 142,134 142,90"
              fill={isChalk ? 'none' : primaryColor}
              fillOpacity={isChalk ? 0 : 0.16}
              stroke={strokeMain}
              strokeWidth="2.5"
            />
            <circle cx="180" cy="68" r="6" fill={isChalk ? '#e2f1e7' : primaryColor} />
            <circle cx="218" cy="90" r="6" fill={isChalk ? '#a7d7b8' : secondaryColor} />
            <circle cx="218" cy="134" r="6" fill={aFill} />
            <circle cx="180" cy="156" r="6" fill={isChalk ? '#e2f1e7' : primaryColor} />
            <circle cx="142" cy="134" r="6" fill={isChalk ? '#a7d7b8' : secondaryColor} />
            <circle cx="142" cy="90" r="6" fill={aFill} />
          </g>
          <text x="180" y="206" textAnchor="middle" fill={strokeMain} fontSize="12" fontWeight="700">
            KHTN – THCS Trường Vinh 1
          </text>
        </svg>
      );
  }
};
