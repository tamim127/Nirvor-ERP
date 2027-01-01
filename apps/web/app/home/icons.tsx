import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function NirvorLogoMark(props: IconProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <rect x="2" y="2" width="32" height="32" rx="9" fill="#08735E" />
      <path
        d="M11 24.5V12.5L18 8.5L25 12.5V24.5L18 28.5L11 24.5Z"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 21.5V15.2L21.5 20.8V14.5"
        stroke="#A7F3D0"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LayersIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 3L2 8.5L12 14L22 8.5L12 3Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 13L12 18.5L22 13" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 17.5L12 23L22 17.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ShieldCheckIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M12 2.5L4.5 5.8V11.5C4.5 16.4 7.7 20.8 12 22C16.3 20.8 19.5 16.4 19.5 11.5V5.8L12 2.5Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9 12.2L11.2 14.4L15.5 9.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BoltIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M13 2L4.5 13.5H11.5L10.5 22L19.5 10.5H12.5L13 2Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloudIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M6.5 19H17.5C20 19 21.5 17.2 21.5 15C21.5 12.9 19.9 11.2 17.8 11C17.2 7.6 14.3 5 10.8 5C7.1 5 4.1 7.9 4 11.5C2.5 12.1 1.5 13.5 1.5 15.2C1.5 17.3 3.4 19 6.5 19Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BarChartIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      {...props}
    >
      <rect x="4" y="13" width="3.5" height="7" rx="1" />
      <rect x="10.25" y="9" width="3.5" height="11" rx="1" />
      <rect x="16.5" y="4" width="3.5" height="16" rx="1" />
    </svg>
  );
}

export function BoxIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 2.8L20 7.2V16.8L12 21.2L4 16.8V7.2L12 2.8Z" strokeLinejoin="round" />
      <path d="M4 7.2L12 11.6L20 7.2" strokeLinejoin="round" />
      <path d="M12 11.6V21.2" strokeLinecap="round" />
    </svg>
  );
}

export function CartIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path d="M3 4H5.5L7.8 14.5H18.5L21 7H6.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9.2" cy="18.5" r="1.6" />
      <circle cx="17.5" cy="18.5" r="1.6" />
    </svg>
  );
}

export function CoinsIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <ellipse cx="12" cy="6.5" rx="7" ry="3" />
      <path d="M5 6.5V12C5 13.7 8.1 15 12 15C15.9 15 19 13.7 19 12V6.5" />
      <path d="M5 12V17.5C5 19.2 8.1 20.5 12 20.5C15.9 20.5 19 19.2 19 17.5V12" />
    </svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19C3.5 15.8 6 13.8 9 13.8C12 13.8 14.5 15.8 14.5 19" strokeLinecap="round" />
      <path
        d="M16 5.5C17.6 5.9 18.8 7.3 18.8 9C18.8 10.7 17.6 12.1 16 12.5"
        strokeLinecap="round"
      />
      <path d="M17.2 14.3C19.5 14.9 21 16.7 21 19" strokeLinecap="round" />
    </svg>
  );
}

export function FactoryChartIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path d="M3 20V10L8.5 13.5V10L14 13.5V6H21V20H3Z" strokeLinejoin="round" />
      <path d="M7 17H9M12 17H14M17 17H18" strokeLinecap="round" />
    </svg>
  );
}

export function HeadsetIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 13V11C4 6.6 7.6 3 12 3C16.4 3 20 6.6 20 11V13" strokeLinecap="round" />
      <rect x="2.5" y="12" width="3.5" height="6" rx="1.5" />
      <rect x="18" y="12" width="3.5" height="6" rx="1.5" />
      <path d="M18 18C18 19.7 16.2 21 14 21H12" strokeLinecap="round" />
    </svg>
  );
}

export function GraduationCapIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path d="M2 9.5L12 4.5L22 9.5L12 14.5L2 9.5Z" strokeLinejoin="round" />
      <path
        d="M6 11.5V16.5C6 18.2 8.7 19.5 12 19.5C15.3 19.5 18 18.2 18 16.5V11.5"
        strokeLinecap="round"
      />
      <path d="M22 9.5V15.5" strokeLinecap="round" />
    </svg>
  );
}

export function RocketIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M14.5 4.5C17.5 4.5 19.5 6.5 19.5 9.5C19.5 13 16 16.5 12 18.5L9.5 16C11.5 12 14.5 8.5 14.5 4.5Z"
        strokeLinejoin="round"
      />
      <path d="M9.5 16L6 15.5L8.5 12" strokeLinejoin="round" />
      <path d="M12 18.5L12.5 22L16 19.5" strokeLinejoin="round" />
      <circle cx="15" cy="9" r="1.3" fill="currentColor" stroke="none" />
      <path d="M5 19L7.5 16.5" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 10H16M11.5 5.5L16 10L11.5 14.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlayCircleIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M10 8.8L15.8 12L10 15.2V8.8Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      aria-hidden="true"
      {...props}
    >
      <path d="M4.5 10.5L8.2 14.2L15.5 6.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      {...props}
    >
      <path d="M5.5 7.5L10 12L14.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GlobeIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12H21" />
      <path d="M12 3C14.5 5.7 15.8 8.7 15.8 12C15.8 15.3 14.5 18.3 12 21C9.5 18.3 8.2 15.3 8.2 12C8.2 8.7 9.5 5.7 12 3Z" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 7H20M4 12H20M4 17H20" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      {...props}
    >
      <path d="M6 6L18 18M18 6L6 18" strokeLinecap="round" />
    </svg>
  );
}

export function BangladeshSkylineBackdrop() {
  return (
    <svg
      className="hero-skyline"
      viewBox="0 0 1440 220"
      fill="none"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="skylineGrad"
          x1="0"
          y1="0"
          x2="1440"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0D4F40" stopOpacity="0.28" />
          <stop offset="30%" stopColor="#0D6E57" stopOpacity="0.16" />
          <stop offset="70%" stopColor="#0F766E" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#08735E" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient
          id="waterGrad"
          x1="0"
          y1="185"
          x2="0"
          y2="220"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0C5E4C" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* National Martyrs' Memorial silhouette */}
      <path
        d="M52 186L96 58L108 186H52ZM66 186L96 76L122 186H66ZM80 186L96 96L136 186H80Z"
        fill="url(#skylineGrad)"
      />
      {/* City skyline silhouettes */}
      <path d="M0 186H1440V220H0V186Z" fill="url(#waterGrad)" />
      <path
        d="M160 186V150H188V186M196 186V134H224V186M232 186V156H268V186M278 186V122H312V186M322 186V144H356V186M368 186V136H400V186M412 186V158H452V186M1080 186V146H1118V186M1128 186V126H1164V186M1174 186V140H1212V186M1222 186V116H1260V186M1270 186V138H1310V186M1320 186V150H1364V186"
        fill="url(#skylineGrad)"
      />
    </svg>
  );
}
