import React from 'react';

export default function ClubLogo({ teamId, logoUrl, size = 'md', className = '' }) {
  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-14 h-14',
  }[size] || 'w-9 h-9';

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`${teamId} logo`}
        className={`${sizeClasses} ${className} rounded-lg object-cover bg-white border border-slate-200/80 shadow-sm shrink-0`}
      />
    );
  }

  switch (teamId) {
    case 'gambella':
      // Gambella City - Shield with regional tricolor (green, red, black) and basketball star
      return (
        <svg viewBox="0 0 100 100" className={`${sizeClasses} ${className} drop-shadow-sm shrink-0`} fill="none">
          <path d="M50 5 L88 22 V55 C88 75 50 95 50 95 C50 95 12 75 12 55 V22 Z" fill="#ffffff" stroke="#16a34a" strokeWidth="4" />
          <path d="M16 25 H84 V42 H16 Z" fill="#16a34a" />
          <path d="M16 42 H84 V58 H16 Z" fill="#dc2626" />
          <path d="M16 58 H84 V72 C80 80 50 91 50 91 C50 91 20 80 16 72 Z" fill="#0f172a" />
          {/* Basketball in Center */}
          <circle cx="50" cy="50" r="18" fill="#f97316" stroke="#ffffff" strokeWidth="2.5" />
          <path d="M32 50 H68" stroke="#ffffff" strokeWidth="2" />
          <path d="M50 32 V68" stroke="#ffffff" strokeWidth="2" />
          <path d="M37 37 C43 43 43 57 37 63" stroke="#ffffff" strokeWidth="1.8" />
          <path d="M63 37 C57 43 57 57 63 63" stroke="#ffffff" strokeWidth="1.8" />
        </svg>
      );

    case 'sheger':
      // Sheger City - Circular black, red, and white crest with basketball
      return (
        <svg viewBox="0 0 100 100" className={`${sizeClasses} ${className} drop-shadow-sm shrink-0`} fill="none">
          <circle cx="50" cy="50" r="46" fill="#0f172a" stroke="#b91c1c" strokeWidth="6" />
          <circle cx="50" cy="50" r="38" fill="#ffffff" />
          <circle cx="50" cy="50" r="34" fill="#b91c1c" />
          {/* Stylized Sheger Eagle Wings & Ball */}
          <path d="M22 45 Q50 20 78 45 Q50 65 22 45 Z" fill="#ffffff" opacity="0.9" />
          <circle cx="50" cy="50" r="16" fill="#f97316" stroke="#0f172a" strokeWidth="2" />
          <path d="M34 50 H66" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M50 34 V66" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M39 39 C44 44 44 56 39 61" stroke="#0f172a" strokeWidth="1.2" />
          <path d="M61 39 C56 44 56 56 61 61" stroke="#0f172a" strokeWidth="1.2" />
          <text x="50" y="80" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ffffff" letterSpacing="1">SHEGER</text>
        </svg>
      );

    case 'welkite':
      // Welkite City - Green and Gold circular emblem with lightning / basketball
      return (
        <svg viewBox="0 0 100 100" className={`${sizeClasses} ${className} drop-shadow-sm shrink-0`} fill="none">
          <circle cx="50" cy="50" r="46" fill="#15803d" stroke="#eab308" strokeWidth="6" />
          <circle cx="50" cy="50" r="36" fill="#fef08a" />
          <circle cx="50" cy="50" r="26" fill="#15803d" />
          {/* Lightning & Basketball */}
          <circle cx="50" cy="50" r="16" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
          <path d="M34 50 H66" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M50 34 V66" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M48 24 L56 36 H48 L54 48 L42 38 H50 Z" fill="#eab308" />
          <text x="50" y="87" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff" letterSpacing="0.5">WELKITE</text>
        </svg>
      );

    case 'sports-academy':
      // Ethiopian Sports Academy (ESA) - National Green/Yellow/Red Shield & Gold Trophy
      return (
        <svg viewBox="0 0 100 100" className={`${sizeClasses} ${className} drop-shadow-sm shrink-0`} fill="none">
          <path d="M50 5 L88 20 V56 C88 76 50 95 50 95 C50 95 12 76 12 56 V20 Z" fill="#047857" stroke="#eab308" strokeWidth="4" />
          {/* Ethiopian Tricolor Diagonal Ribbon */}
          <path d="M14 36 L86 36 L87 44 L13 44 Z" fill="#15803d" />
          <path d="M13 44 L87 44 L87 52 L13 52 Z" fill="#facc15" />
          <path d="M13 52 L87 52 L86 60 L14 60 Z" fill="#dc2626" />
          {/* Trophy & Basketball */}
          <circle cx="50" cy="50" r="16" fill="#ffffff" stroke="#eab308" strokeWidth="2" />
          <circle cx="50" cy="50" r="13" fill="#f97316" />
          <path d="M37 50 H63" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M50 37 V63" stroke="#ffffff" strokeWidth="1.5" />
          <text x="50" y="86" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fef08a">ESA</text>
        </svg>
      );

    case 'hawassa':
      // Hawassa City - Lake Blue with wave crest and sunrise basketball
      return (
        <svg viewBox="0 0 100 100" className={`${sizeClasses} ${className} drop-shadow-sm shrink-0`} fill="none">
          <circle cx="50" cy="50" r="46" fill="#0284c7" stroke="#38bdf8" strokeWidth="5" />
          <circle cx="50" cy="50" r="38" fill="#ffffff" />
          {/* Lake Awassa Waves */}
          <path d="M14 60 Q32 50 50 60 T86 60 V80 C80 88 50 94 50 94 C50 94 20 88 14 80 Z" fill="#0369a1" />
          <path d="M16 68 Q32 60 50 68 T84 68" stroke="#38bdf8" strokeWidth="3" fill="none" />
          {/* Rising Basketball Sun */}
          <circle cx="50" cy="42" r="18" fill="#f97316" stroke="#ffffff" strokeWidth="2.5" />
          <path d="M32 42 H68" stroke="#ffffff" strokeWidth="2" />
          <path d="M50 24 V60" stroke="#ffffff" strokeWidth="2" />
          <path d="M37 29 C43 35 43 49 37 55" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M63 29 C57 35 57 49 63 55" stroke="#ffffff" strokeWidth="1.5" />
          <text x="50" y="86" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">HAWASSA</text>
        </svg>
      );

    case 'addis-ababa':
      // Addis Ababa City - Royal Indigo/Purple Shield with Golden Lion & Basketball
      return (
        <svg viewBox="0 0 100 100" className={`${sizeClasses} ${className} drop-shadow-sm shrink-0`} fill="none">
          <path d="M50 6 L88 22 V56 C88 76 50 95 50 95 C50 95 12 76 12 56 V22 Z" fill="#4338ca" stroke="#fbbf24" strokeWidth="4" />
          <circle cx="50" cy="46" r="22" fill="#ffffff" />
          {/* Basketball with Golden Star */}
          <circle cx="50" cy="46" r="18" fill="#f97316" stroke="#4338ca" strokeWidth="2" />
          <path d="M32 46 H68" stroke="#ffffff" strokeWidth="1.8" />
          <path d="M50 28 V64" stroke="#ffffff" strokeWidth="1.8" />
          {/* Lion crown text */}
          <text x="50" y="84" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fde68a">ADDIS</text>
        </svg>
      );

    case 'dire-dawa':
      // Dire Dawa City - Teal & Orange Railway Gear & Basketball
      return (
        <svg viewBox="0 0 100 100" className={`${sizeClasses} ${className} drop-shadow-sm shrink-0`} fill="none">
          <circle cx="50" cy="50" r="46" fill="#0d9488" stroke="#f97316" strokeWidth="5" />
          <circle cx="50" cy="50" r="37" fill="#ffffff" />
          <circle cx="50" cy="50" r="32" fill="#0f766e" />
          {/* Basketball */}
          <circle cx="50" cy="50" r="17" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
          <path d="M33 50 H67" stroke="#ffffff" strokeWidth="1.8" />
          <path d="M50 33 V67" stroke="#ffffff" strokeWidth="1.8" />
          <text x="50" y="87" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff" letterSpacing="0.5">DIRE DAWA</text>
        </svg>
      );

    case 'harar':
      // Harar City - Purple Historic Gate of Harar Jugol & Basketball
      return (
        <svg viewBox="0 0 100 100" className={`${sizeClasses} ${className} drop-shadow-sm shrink-0`} fill="none">
          <circle cx="50" cy="50" r="46" fill="#7e22ce" stroke="#f59e0b" strokeWidth="5" />
          <circle cx="50" cy="50" r="37" fill="#faf5ff" />
          {/* Harar Jugol Arch Gate */}
          <path d="M28 66 V44 Q50 30 72 44 V66 H60 V48 Q50 42 40 48 V66 Z" fill="#6b21a8" />
          {/* Basketball in Center */}
          <circle cx="50" cy="48" r="13" fill="#f97316" stroke="#ffffff" strokeWidth="1.8" />
          <path d="M37 48 H63" stroke="#ffffff" strokeWidth="1.4" />
          <path d="M50 35 V61" stroke="#ffffff" strokeWidth="1.4" />
          <text x="50" y="86" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fde047">HARAR</text>
        </svg>
      );

    default:
      return (
        <div className={`${sizeClasses} ${className} rounded-lg bg-slate-700 text-white flex items-center justify-center font-bold text-xs shrink-0`}>
          🏀
        </div>
      );
  }
}
