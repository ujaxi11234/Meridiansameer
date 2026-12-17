import { useId } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../utils/format';

export function WavingHandIcon({ className = 'w-9 h-9' }: { className?: string }) {
  const id = useId();
  return (
    <motion.svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn(className, 'inline-block shrink-0 drop-shadow-[0_6px_18px_rgba(168,85,247,0.7)]')}
      animate={{ rotate: [0, 14, -8, 10, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 4.5, ease: 'easeInOut' }}
    >
      <defs>
        <linearGradient id={`${id}-hand`} x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E9D5FF" />
          <stop offset="42%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="14" y1="10" x2="32" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Motion wave lines */}
      <path d="M29 6.5C33.5 7.5 37 10.5 39 14.5" stroke="#C084FC" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M34 4.5C38 6 41 9 42.8 12.6" stroke="#818CF8" strokeWidth="1.9" strokeLinecap="round" strokeOpacity="0.6" />
      {/* Stylized 3D palm & fingers */}
      <path
        d="M21.5 23.5L13.2 14.6C11.9 13.2 12 11 13.4 9.7C14.8 8.4 17 8.5 18.3 9.9L24.2 16.2L19.4 9.5C18.3 7.9 18.6 5.8 20.2 4.7C21.7 3.6 23.8 4 24.9 5.5L29.6 12.4L26.8 7.8C25.8 6.2 26.3 4.1 27.9 3.1C29.5 2.1 31.6 2.6 32.6 4.2L37.4 12.5C39.2 15.6 39.8 19.4 39 23.2L38.1 27.3C36.5 34.4 29.8 39.2 22.6 38.4C18.3 37.9 14.6 35.6 12.3 32.2L8.4 26.1C7.3 24.4 7.8 22.1 9.5 21C11.1 20 13.2 20.4 14.4 21.8L17.4 25.4L10.5 18.4C9.2 17.1 9.2 14.9 10.6 13.6C11.9 12.3 14.1 12.3 15.4 13.6L21.5 23.5Z"
        fill={`url(#${id}-hand)`}
        transform="translate(1, 3) scale(0.92)"
      />
      <ellipse cx="22" cy="27" rx="7" ry="5" fill={`url(#${id}-shine)`} transform="rotate(-18 22 27)" />
    </motion.svg>
  );
}

export function HeroGrowthGraphic({ className = 'w-[340px] h-[148px]' }: { className?: string }) {
  const id = useId();
  return (
    <motion.div
      className={cn(className, 'relative pointer-events-none select-none shrink-0')}
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 380 180" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id={`${id}-disc`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#3B82F6" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-ring1`} x1="60" y1="138" x2="320" y2="138" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="45%" stopColor="#38BDF8" />
            <stop offset="78%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>
          <linearGradient id={`${id}-bar1`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="45%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#312E81" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id={`${id}-bar2`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C4B5FD" />
            <stop offset="45%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#3730A3" stopOpacity="0.84" />
          </linearGradient>
          <linearGradient id={`${id}-bar3`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E9D5FF" />
            <stop offset="40%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#4C1D95" stopOpacity="0.86" />
          </linearGradient>
          <linearGradient id={`${id}-arrow`} x1="110" y1="108" x2="265" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.15" />
            <stop offset="45%" stopColor="#8B5CF6" />
            <stop offset="85%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#F0F9FF" />
          </linearGradient>
          <filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`${id}-soft`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>

        {/* Soft ambient aura beneath platform */}
        <ellipse cx="196" cy="138" rx="145" ry="38" fill={`url(#${id}-disc)`} filter={`url(#${id}-soft)`} />

        {/* Concentric holographic rings */}
        <ellipse cx="196" cy="140" rx="134" ry="27" stroke={`url(#${id}-ring1)`} strokeOpacity="0.32" strokeWidth="1.5" />
        <ellipse cx="196" cy="140" rx="116" ry="22" stroke={`url(#${id}-ring1)`} strokeOpacity="0.72" strokeWidth="2" filter={`url(#${id}-glow)`} />
        <ellipse cx="196" cy="140" rx="94" ry="16" stroke="#A78BFA" strokeOpacity="0.48" strokeWidth="1.4" />
        <ellipse cx="196" cy="140" rx="70" ry="11" fill="#312E81" fillOpacity="0.42" stroke="#38BDF8" strokeOpacity="0.6" strokeWidth="1.2" />

        {/* Frosted glass floating card behind bars */}
        <g transform="translate(106, 56) skewY(-10)">
          <rect x="0" y="0" width="58" height="72" rx="9" fill="#1E1B4B" fillOpacity="0.65" stroke="#818CF8" strokeOpacity="0.42" strokeWidth="1.2" />
          <rect x="10" y="14" width="28" height="4.5" rx="2.2" fill="#93C5FD" fillOpacity="0.55" />
          <rect x="10" y="25" width="38" height="4" rx="2" fill="#818CF8" fillOpacity="0.38" />
          <rect x="10" y="35" width="32" height="4" rx="2" fill="#818CF8" fillOpacity="0.3" />
          <rect x="10" y="45" width="36" height="4" rx="2" fill="#6366F1" fillOpacity="0.24" />
        </g>

        {/* 3D Bar 1 */}
        <g transform="translate(138, 108)">
          <rect x="0" y="4" width="22" height="32" rx="4" fill={`url(#${id}-bar1)`} />
          <rect x="15" y="4" width="7" height="32" rx="2" fill="#1E1B4B" fillOpacity="0.38" />
          <ellipse cx="11" cy="4" rx="11" ry="4" fill="#BFDBFE" fillOpacity="0.92" />
        </g>

        {/* 3D Bar 2 */}
        <g transform="translate(172, 92)">
          <rect x="0" y="4" width="24" height="48" rx="4" fill={`url(#${id}-bar1)`} />
          <rect x="17" y="4" width="7" height="48" rx="2" fill="#1E1B4B" fillOpacity="0.36" />
          <ellipse cx="12" cy="4" rx="12" ry="4" fill="#C7D2FE" fillOpacity="0.95" />
        </g>

        {/* 3D Bar 3 */}
        <g transform="translate(208, 72)">
          <rect x="0" y="4" width="24" height="68" rx="4" fill={`url(#${id}-bar2)`} />
          <rect x="17" y="4" width="7" height="68" rx="2" fill="#1E1B4B" fillOpacity="0.34" />
          <ellipse cx="12" cy="4" rx="12" ry="4" fill="#DDD6FE" fillOpacity="0.95" />
        </g>

        {/* 3D Bar 4 */}
        <g transform="translate(244, 52)">
          <rect x="0" y="4" width="25" height="88" rx="4" fill={`url(#${id}-bar3)`} filter={`url(#${id}-glow)`} />
          <rect x="18" y="4" width="7" height="88" rx="2" fill="#2E1065" fillOpacity="0.32" />
          <ellipse cx="12.5" cy="4" rx="12.5" ry="4.5" fill="#F5D0FE" />
        </g>

        {/* Sweeping glowing growth arrow */}
        <path
          d="M114 96C164 88 214 66 254 27"
          stroke={`url(#${id}-arrow)`}
          strokeWidth="6.5"
          strokeLinecap="round"
          filter={`url(#${id}-glow)`}
        />
        <path
          d="M236 22L263 14L257 42L249 30L236 22Z"
          fill="#E0E7FF"
          filter={`url(#${id}-glow)`}
        />

        {/* Subtle glowing sparks */}
        <circle cx="96" cy="118" r="2.2" fill="#38BDF8" filter={`url(#${id}-glow)`} />
        <circle cx="292" cy="68" r="2" fill="#C084FC" filter={`url(#${id}-glow)`} />
        <circle cx="282" cy="110" r="1.6" fill="#22D3EE" />
      </svg>
    </motion.div>
  );
}

export function SidebarGrowthGraphic({ className = 'w-28 h-20' }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 130 88" fill="none" className={cn(className, 'mx-auto overflow-visible')} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id={`${id}-b2`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.7" />
        </linearGradient>
        <filter id={`${id}-g`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ellipse cx="66" cy="74" rx="46" ry="8" fill="#6366F1" fillOpacity="0.28" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.2" filter={`url(#${id}-g)`} />
      <rect x="28" y="56" width="12" height="17" rx="3" fill={`url(#${id}-b2)`} />
      <rect x="46" y="47" width="12" height="26" rx="3" fill={`url(#${id}-b2)`} />
      <rect x="64" y="37" width="12" height="36" rx="3" fill={`url(#${id}-b)`} />
      <rect x="82" y="25" width="13" height="48" rx="3" fill={`url(#${id}-b)`} filter={`url(#${id}-g)`} />
      <path d="M22 52C44 48 68 34 89 15" stroke="#7DD3FC" strokeWidth="3.5" strokeLinecap="round" filter={`url(#${id}-g)`} />
      <path d="M80 12L95 8L92 23L87 17L80 12Z" fill="#E0F2FE" filter={`url(#${id}-g)`} />
    </svg>
  );
}

export function RocketGraphic({ className = 'w-full h-full' }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 260 220" fill="none" className={cn(className, 'pointer-events-none select-none')} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="168" y1="30" x2="210" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#A5B4FC" />
        </linearGradient>
        <linearGradient id={`${id}-fin`} x1="140" y1="70" x2="200" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id={`${id}-flame`} x1="158" y1="98" x2="122" y2="136" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="40%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-cloud1`} x1="130" y1="120" x2="250" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#2E1065" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`${id}-cloud2`} x1="155" y1="150" x2="260" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.6" />
        </linearGradient>
        <filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Soft starlight specks */}
      <circle cx="42" cy="46" r="1.4" fill="#E9D5FF" fillOpacity="0.75" />
      <circle cx="96" cy="28" r="1.8" fill="#BAE6FD" fillOpacity="0.8" />
      <circle cx="128" cy="64" r="1.1" fill="#C4B5FD" fillOpacity="0.65" />
      <circle cx="24" cy="96" r="1.2" fill="#A5B4FC" fillOpacity="0.55" />

      {/* Puffy glowing indigo-violet clouds at bottom-right */}
      <circle cx="238" cy="196" r="56" fill={`url(#${id}-cloud1)`} />
      <circle cx="188" cy="204" r="46" fill={`url(#${id}-cloud1)`} />
      <circle cx="216" cy="158" r="34" fill={`url(#${id}-cloud2)`} />
      <circle cx="152" cy="212" r="34" fill={`url(#${id}-cloud2)`} />
      <circle cx="246" cy="138" r="24" fill="#7C3AED" fillOpacity="0.5" />

      {/* Floating Rocket */}
      <motion.g
        animate={{ x: [0, 5, 0], y: [0, -6, 0] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <g transform="translate(178, 72) rotate(42)">
          {/* Thruster flame */}
          <path d="M-11 26C-10 46 0 60 0 60C0 60 10 46 11 26H-11Z" fill={`url(#${id}-flame)`} filter={`url(#${id}-glow)`} />
          {/* Side fins */}
          <path d="M-18 8L-32 30C-26 32 -18 29 -14 23L-18 8Z" fill={`url(#${id}-fin)`} />
          <path d="M18 8L32 30C26 32 18 29 14 23L18 8Z" fill={`url(#${id}-fin)`} />
          {/* Rocket body */}
          <path
            d="M0 -48C17 -32 23 -6 17 24H-17C-23 -6 -17 -32 0 -48Z"
            fill={`url(#${id}-body)`}
            filter={`url(#${id}-glow)`}
          />
          {/* Nose tip */}
          <path d="M0 -48C7 -40 12 -30 14 -20H-14C-12 -30 -7 -40 0 -48Z" fill={`url(#${id}-fin)`} />
          {/* Center nozzle base */}
          <rect x="-12" y="22" width="24" height="6" rx="3" fill="#4338CA" />
          {/* Window porthole */}
          <circle cx="0" cy="-2" r="10.5" fill="#4F46E5" stroke="#C4B5FD" strokeWidth="2.4" />
          <circle cx="-2.5" cy="-4.5" r="3.2" fill="#BAE6FD" fillOpacity="0.9" />
          {/* Center stabilizer fin */}
          <rect x="-2.5" y="13" width="5" height="17" rx="2.5" fill="#7C3AED" />
        </g>
      </motion.g>
    </svg>
  );
}

export function AuroraBackdropWaves({ isLight = false }: { isLight?: boolean }) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 1600 620"
      preserveAspectRatio="none"
      fill="none"
      className={cn(
        'absolute top-0 left-0 w-full h-[540px] pointer-events-none select-none',
        isLight ? 'opacity-28' : 'opacity-95'
      )}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-w1`} x1="180" y1="220" x2="1560" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6D28D9" stopOpacity="0" />
          <stop offset="28%" stopColor="#7C3AED" stopOpacity="0.72" />
          <stop offset="58%" stopColor="#2563EB" stopOpacity="0.9" />
          <stop offset="82%" stopColor="#22D3EE" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-w2`} x1="240" y1="120" x2="1520" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0" />
          <stop offset="32%" stopColor="#A855F7" stopOpacity="0.82" />
          <stop offset="68%" stopColor="#6366F1" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-blur`} x="-10%" y="-40%" width="120%" height="180%">
          <feGaussianBlur stdDeviation="8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`${id}-wide`} x="-10%" y="-50%" width="120%" height="200%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
      </defs>

      <path
        d="M160 320C440 160 660 360 920 210C1140 84 1340 280 1600 130"
        stroke={`url(#${id}-w1)`}
        strokeWidth="22"
        strokeOpacity="0.28"
        filter={`url(#${id}-wide)`}
      />
      <path
        d="M220 270C520 120 710 310 980 155C1200 32 1380 230 1600 95"
        stroke={`url(#${id}-w2)`}
        strokeWidth="18"
        strokeOpacity="0.24"
        filter={`url(#${id}-wide)`}
      />
      <path
        d="M180 318C450 158 670 356 930 206C1150 80 1345 276 1600 128"
        stroke={`url(#${id}-w1)`}
        strokeWidth="2.4"
        filter={`url(#${id}-blur)`}
      />
      <path
        d="M280 245C560 110 740 296 1010 144C1220 28 1400 220 1600 88"
        stroke={`url(#${id}-w2)`}
        strokeWidth="2"
        filter={`url(#${id}-blur)`}
      />
      <path
        d="M640 310C840 190 1010 310 1220 175C1370 78 1490 170 1600 120"
        stroke="#38BDF8"
        strokeOpacity="0.52"
        strokeWidth="1.4"
        filter={`url(#${id}-blur)`}
      />
    </svg>
  );
}

export function SidebarEdgeRibbon() {
  const id = useId();
  return (
    <svg
      viewBox="0 0 240 900"
      preserveAspectRatio="none"
      fill="none"
      className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-85"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-s`} x1="230" y1="220" x2="120" y2="900" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" stopOpacity="0" />
          <stop offset="32%" stopColor="#8B5CF6" stopOpacity="0.65" />
          <stop offset="72%" stopColor="#A855F7" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#6D28D9" stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id={`${id}-r`} cx="96%" cy="96%" r="55%">
          <stop offset="0%" stopColor="#9333EA" stopOpacity="0.65" />
          <stop offset="48%" stopColor="#4F46E5" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-b`} x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="240" height="900" fill={`url(#${id}-r)`} />
      <path
        d="M238 260C188 380 142 465 98 560C170 500 212 435 238 355"
        stroke={`url(#${id}-s)`}
        strokeWidth="2.2"
        filter={`url(#${id}-b)`}
      />
      <path
        d="M238 330C185 450 150 530 112 615"
        stroke="#C084FC"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
    </svg>
  );
}

export function AnalyticsCornerWaves() {
  const id = useId();
  return (
    <svg
      viewBox="0 0 420 110"
      preserveAspectRatio="none"
      fill="none"
      className="absolute bottom-0 left-0 w-full h-24 pointer-events-none select-none opacity-80"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-c`} x1="120" y1="105" x2="420" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
          <stop offset="38%" stopColor="#22D3EE" stopOpacity="0.72" />
          <stop offset="72%" stopColor="#818CF8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#C084FC" stopOpacity="0.9" />
        </linearGradient>
        <filter id={`${id}-f`} x="-10%" y="-40%" width="120%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M110 108C200 96 270 54 345 64C380 68 405 46 420 26"
        stroke={`url(#${id}-c)`}
        strokeWidth="2.2"
        filter={`url(#${id}-f)`}
      />
      <path
        d="M170 110C250 100 310 72 376 80C398 82 412 70 420 56"
        stroke="#38BDF8"
        strokeOpacity="0.42"
        strokeWidth="1.2"
      />
    </svg>
  );
}
