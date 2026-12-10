import React from 'react';
import { VisualArchetype } from '../types/store';

interface ProductIllustrationProps {
  visual: VisualArchetype;
  accentColor: string;
  secondaryColor: string;
  className?: string;
}

export const ProductIllustration: React.FC<ProductIllustrationProps> = ({
  visual,
  accentColor,
  secondaryColor,
  className = 'w-full h-full',
}) => {
  const uid = React.useId().replace(/:/g, '');

  const renderShape = () => {
    switch (visual) {
      case 'running_shoe':
        return (
          <g>
            <ellipse cx="120" cy="148" rx="76" ry="10" fill="#0F172A" opacity="0.10" />
            {/* Outsole */}
            <path
              d="M38 134 Q75 144 125 141 Q175 138 202 128 Q208 124 204 118 L188 117 Q140 128 45 123 Z"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />
            <path
              d="M44 137 Q95 145 155 141 Q188 138 202 130 L199 125 Q150 136 46 131 Z"
              fill={secondaryColor}
            />
            {/* Upper Knit Body */}
            <path
              d="M44 123 C42 98 56 80 74 74 L94 94 C112 96 128 84 142 74 L178 96 C195 104 205 112 204 119 C170 128 96 129 44 123 Z"
              fill={`url(#grad-${uid})`}
            />
            {/* Dynamic Side Stripe */}
            <path
              d="M78 112 Q115 98 158 106 L146 118 Q112 112 72 120 Z"
              fill="#FFFFFF"
              opacity="0.92"
            />
            {/* Laces */}
            <path
              d="M116 86 L132 79 M126 93 L142 86 M136 100 L152 93"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Heel tab */}
            <path d="M52 86 L62 72 L71 78" stroke={secondaryColor} strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>
        );

      case 'sneaker':
        return (
          <g>
            <ellipse cx="120" cy="148" rx="74" ry="9" fill="#0F172A" opacity="0.10" />
            <rect x="44" y="122" width="154" height="19" rx="9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <path
              d="M46 122 C45 102 52 80 70 76 L92 92 C110 92 126 78 136 74 L172 95 C190 103 198 112 198 122 Z"
              fill={`url(#grad-${uid})`}
            />
            <path d="M88 106 L156 106 L148 116 L80 116 Z" fill={secondaryColor} opacity="0.9" />
            <path d="M115 86 L134 80 M124 94 L143 88" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      case 'boot':
        return (
          <g>
            <ellipse cx="120" cy="150" rx="70" ry="10" fill="#0F172A" opacity="0.12" />
            <path
              d="M48 135 L192 135 L196 144 L44 144 Z"
              fill="#1E293B"
            />
            <path
              d="M52 144 L62 144 L62 148 L52 148 Z M72 144 L84 144 L84 148 L72 148 Z M96 144 L108 144 L108 148 L96 148 Z M120 144 L132 144 L132 148 L120 148 Z M144 144 L156 144 L156 148 L144 148 Z M168 144 L182 144 L182 148 L168 148 Z"
              fill="#0F172A"
            />
            <path
              d="M54 135 L58 54 L106 54 L118 88 L174 106 C190 112 194 124 192 135 Z"
              fill={`url(#grad-${uid})`}
            />
            <rect x="56" y="54" width="52" height="14" rx="4" fill={secondaryColor} />
            <circle cx="110" cy="70" r="2.5" fill="#F8FAFC" />
            <circle cx="114" cy="82" r="2.5" fill="#F8FAFC" />
            <circle cx="122" cy="92" r="2.5" fill="#F8FAFC" />
          </g>
        );

      case 'smartphone':
        return (
          <g>
            <ellipse cx="120" cy="158" rx="44" ry="7" fill="#0F172A" opacity="0.12" />
            <rect x="74" y="24" width="92" height="132" rx="14" fill="#1E293B" />
            <rect x="78" y="28" width="84" height="124" rx="11" fill={`url(#grad-${uid})`} />
            {/* Screen glare */}
            <path d="M84 34 L138 34 L98 146 L84 146 Z" fill="#FFFFFF" opacity="0.15" />
            {/* Camera island */}
            <rect x="108" y="33" width="24" height="6" rx="3" fill="#0F172A" />
            {/* Back camera ring overlay */}
            <rect x="132" y="48" width="24" height="36" rx="6" fill="#0F172A" opacity="0.88" />
            <circle cx="144" cy="58" r="5" fill={secondaryColor} stroke="#475569" strokeWidth="1.5" />
            <circle cx="144" cy="73" r="5" fill="#334155" stroke="#475569" strokeWidth="1.5" />
          </g>
        );

      case 'smartwatch':
        return (
          <g>
            <ellipse cx="120" cy="160" rx="36" ry="7" fill="#0F172A" opacity="0.12" />
            {/* Straps */}
            <rect x="96" y="20" width="48" height="36" rx="8" fill="#334155" />
            <rect x="96" y="124" width="48" height="36" rx="8" fill="#334155" />
            {/* Watch Case */}
            <circle cx="120" cy="90" r="44" fill="#1E293B" stroke="#475569" strokeWidth="3" />
            <circle cx="120" cy="90" r="37" fill="#090D16" />
            {/* Crown */}
            <rect x="163" y="82" width="6" height="16" rx="2" fill={secondaryColor} />
            {/* Dial Ticks */}
            <circle cx="120" cy="90" r="30" fill="none" stroke={accentColor} strokeWidth="2" strokeDasharray="3 7" />
            {/* Hands */}
            <line x1="120" y1="90" x2="120" y2="66" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <line x1="120" y1="90" x2="139" y2="99" stroke={secondaryColor} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="120" cy="90" r="4" fill="#FFFFFF" />
          </g>
        );

      case 'laptop':
        return (
          <g>
            <ellipse cx="120" cy="148" rx="82" ry="8" fill="#0F172A" opacity="0.12" />
            {/* Screen lid */}
            <rect x="44" y="36" width="152" height="94" rx="8" fill="#1E293B" />
            <rect x="50" y="42" width="140" height="82" rx="4" fill={`url(#grad-${uid})`} />
            <path d="M56 46 L142 46 L94 120 L56 120 Z" fill="#FFFFFF" opacity="0.14" />
            {/* Base */}
            <path d="M26 130 L214 130 L204 142 L36 142 Z" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1" />
            <rect x="100" y="132" width="40" height="4" rx="2" fill="#64748B" />
          </g>
        );

      case 'headphones':
        return (
          <g>
            <ellipse cx="120" cy="154" rx="54" ry="8" fill="#0F172A" opacity="0.12" />
            <path
              d="M58 104 C58 50 86 30 120 30 C154 30 182 50 182 104"
              fill="none"
              stroke={accentColor}
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M72 52 C88 38 104 34 120 34 C136 34 152 38 168 52"
              fill="none"
              stroke={secondaryColor}
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Earcups */}
            <rect x="46" y="92" width="26" height="48" rx="13" fill="#1E293B" />
            <rect x="64" y="96" width="12" height="40" rx="6" fill="#334155" />
            <rect x="168" y="92" width="26" height="48" rx="13" fill="#1E293B" />
            <rect x="164" y="96" width="12" height="40" rx="6" fill="#334155" />
          </g>
        );

      case 'speaker':
        return (
          <g>
            <ellipse cx="120" cy="156" rx="46" ry="8" fill="#0F172A" opacity="0.14" />
            <rect x="76" y="28" width="88" height="124" rx="16" fill={`url(#grad-${uid})`} />
            <circle cx="120" cy="64" r="22" fill="#0F172A" stroke={secondaryColor} strokeWidth="2.5" />
            <circle cx="120" cy="64" r="9" fill="#334155" />
            <circle cx="120" cy="116" r="26" fill="#0F172A" stroke={secondaryColor} strokeWidth="3" />
            <circle cx="120" cy="116" r="11" fill="#334155" />
          </g>
        );

      case 'tv':
        return (
          <g>
            <ellipse cx="120" cy="152" rx="76" ry="7" fill="#0F172A" opacity="0.12" />
            <rect x="30" y="34" width="180" height="100" rx="6" fill="#0F172A" />
            <rect x="35" y="39" width="170" height="90" rx="3" fill={`url(#grad-${uid})`} />
            <path d="M40 44 L152 44 L86 124 L40 124 Z" fill="#FFFFFF" opacity="0.12" />
            {/* Stand */}
            <path d="M96 134 L86 148 M144 134 L154 148" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      case 'jacket':
        return (
          <g>
            <ellipse cx="120" cy="154" rx="58" ry="8" fill="#0F172A" opacity="0.10" />
            <path
              d="M78 36 L102 36 L120 48 L138 36 L162 36 L190 76 L172 90 L160 72 L160 144 L80 144 L80 72 L68 90 L50 76 Z"
              fill={`url(#grad-${uid})`}
            />
            <line x1="120" y1="48" x2="120" y2="144" stroke={secondaryColor} strokeWidth="2" />
            <rect x="90" y="76" width="20" height="22" rx="2" fill="none" stroke={secondaryColor} strokeWidth="1.5" />
            <rect x="130" y="76" width="20" height="22" rx="2" fill="none" stroke={secondaryColor} strokeWidth="1.5" />
          </g>
        );

      case 'shirt':
        return (
          <g>
            <ellipse cx="120" cy="154" rx="54" ry="7" fill="#0F172A" opacity="0.09" />
            <path
              d="M84 36 L104 36 L120 50 L136 36 L156 36 L186 72 L170 86 L156 72 L156 144 L84 144 L84 72 L70 86 L54 72 Z"
              fill={`url(#grad-${uid})`}
            />
            <path d="M104 36 L120 54 L136 36" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />
            <circle cx="120" cy="68" r="2" fill="#FFFFFF" />
            <circle cx="120" cy="88" r="2" fill="#FFFFFF" />
            <circle cx="120" cy="108" r="2" fill="#FFFFFF" />
          </g>
        );

      case 'watch':
        return (
          <g>
            <ellipse cx="120" cy="158" rx="34" ry="7" fill="#0F172A" opacity="0.12" />
            <rect x="102" y="20" width="36" height="36" rx="4" fill="#78350F" />
            <rect x="102" y="124" width="36" height="36" rx="4" fill="#78350F" />
            <circle cx="120" cy="90" r="42" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="120" cy="90" r="35" fill={accentColor} />
            <circle cx="107" cy="90" r="8" fill="none" stroke={secondaryColor} strokeWidth="1.5" />
            <circle cx="133" cy="90" r="8" fill="none" stroke={secondaryColor} strokeWidth="1.5" />
            <line x1="120" y1="90" x2="120" y2="63" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="120" y1="90" x2="136" y2="80" stroke={secondaryColor} strokeWidth="2" strokeLinecap="round" />
          </g>
        );

      case 'serum':
        return (
          <g>
            <ellipse cx="120" cy="156" rx="34" ry="7" fill="#0F172A" opacity="0.12" />
            {/* Dropper cap */}
            <path d="M112 24 C112 18 128 18 128 24 L130 46 L110 46 Z" fill="#1E293B" />
            <rect x="104" y="44" width="32" height="14" rx="3" fill="#E2E8F0" />
            {/* Amber bottle */}
            <rect x="86" y="58" width="68" height="92" rx="12" fill={`url(#grad-${uid})`} />
            <rect x="94" y="76" width="52" height="54" rx="4" fill="#FFFFFF" opacity="0.92" />
            <line x1="104" y1="94" x2="136" y2="94" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
            <line x1="108" y1="106" x2="132" y2="106" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          </g>
        );

      case 'cream':
        return (
          <g>
            <ellipse cx="120" cy="150" rx="52" ry="8" fill="#0F172A" opacity="0.10" />
            <rect x="68" y="84" width="104" height="58" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <rect x="66" y="64" width="108" height="24" rx="8" fill={`url(#grad-${uid})`} />
            <rect x="84" y="98" width="72" height="28" rx="4" fill={secondaryColor} opacity="0.35" />
            <line x1="96" y1="112" x2="144" y2="112" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      case 'perfume':
        return (
          <g>
            <ellipse cx="120" cy="156" rx="42" ry="7" fill="#0F172A" opacity="0.12" />
            <rect x="106" y="26" width="28" height="24" rx="3" fill="#1E293B" />
            <rect x="112" y="50" width="16" height="10" fill={secondaryColor} />
            <rect x="74" y="60" width="92" height="90" rx="10" fill={`url(#grad-${uid})`} opacity="0.9" />
            <rect x="90" y="82" width="60" height="46" rx="4" fill="#FFFBEB" opacity="0.95" />
            <line x1="102" y1="100" x2="138" y2="100" stroke="#1E293B" strokeWidth="2.5" />
            <line x1="108" y1="112" x2="132" y2="112" stroke={secondaryColor} strokeWidth="2" />
          </g>
        );

      case 'lamp':
        return (
          <g>
            <ellipse cx="120" cy="156" rx="40" ry="7" fill="#0F172A" opacity="0.12" />
            <ellipse cx="120" cy="150" rx="32" ry="6" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="120" y1="74" x2="120" y2="148" stroke={accentColor} strokeWidth="5" />
            <path d="M84 76 L96 30 L144 30 L156 76 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
            <ellipse cx="120" cy="76" rx="36" ry="7" fill="#FDE68A" opacity="0.5" />
          </g>
        );

      case 'espresso':
        return (
          <g>
            <ellipse cx="120" cy="156" rx="58" ry="8" fill="#0F172A" opacity="0.12" />
            <rect x="66" y="34" width="108" height="116" rx="10" fill={`url(#grad-${uid})`} />
            <rect x="74" y="92" width="92" height="50" rx="4" fill="#0F172A" opacity="0.25" />
            {/* Portafilter */}
            <rect x="104" y="72" width="32" height="12" rx="3" fill="#E2E8F0" />
            <line x1="136" y1="78" x2="162" y2="78" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
            {/* Cup */}
            <rect x="104" y="114" width="32" height="24" rx="4" fill="#FFFFFF" />
            <circle cx="120" cy="52" r="9" fill="#FFFFFF" stroke={secondaryColor} strokeWidth="2" />
          </g>
        );

      case 'airfryer':
        return (
          <g>
            <ellipse cx="120" cy="154" rx="52" ry="8" fill="#0F172A" opacity="0.12" />
            <rect x="72" y="32" width="96" height="118" rx="22" fill={`url(#grad-${uid})`} />
            <rect x="86" y="44" width="68" height="22" rx="6" fill="#0F172A" />
            <circle cx="120" cy="55" r="4" fill={secondaryColor} />
            <rect x="82" y="88" width="76" height="52" rx="10" fill="#0F172A" opacity="0.45" />
            <rect x="102" y="102" width="36" height="8" rx="4" fill="#E2E8F0" />
          </g>
        );

      case 'purifier':
      default:
        return (
          <g>
            <ellipse cx="120" cy="156" rx="46" ry="7" fill="#0F172A" opacity="0.10" />
            <rect x="78" y="28" width="84" height="124" rx="20" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <rect x="86" y="78" width="68" height="62" rx="8" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="120" cy="52" r="14" fill="#0F172A" />
            <circle cx="120" cy="52" r="8" fill={secondaryColor} />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 240 180"
      className={className}
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accentColor} />
          <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {renderShape()}
    </svg>
  );
};
