import React from 'react';

interface SignGraphicProps {
  type: string;
  subPlate?: string;
}

const SIGN_LABELS: Record<string, string> = {
  stop: 'Panneau STOP',
  qc_arret: 'Panneau ARRÊT du Québec',
  on_stop: 'Panneau STOP de l’Ontario',
  qc_max_50: 'Panneau MAXIMUM 50 km/h',
  on_max_80: 'Panneau MAXIMUM 80 km/h',
  qc_no_right_on_red: 'Interdiction de virage à droite au feu rouge',
  qc_school_zone: 'Panneau zone scolaire pentagonal jaune-vert',
  qc_slippery: 'Panneau chaussée glissante losange jaune',
  qc_deer: 'Panneau passage de cervidés losange jaune',
  qc_corridor: 'Panneau corridor de sécurité',
  qc_flashing_green: 'Feu vert clignotant prioritaire',
  qc_construction: 'Panneau orange de zone de travaux routiers',
  on_hov: 'Panneau voie réservée covoiturage HOV',
  on_yield: 'Panneau cédez le passage YIELD',
  on_no_u_turn: 'Interdiction de demi-tour',
  on_railway: 'Panneau passage à niveau',
  on_school_bus: 'Panneau arrêt d’autobus scolaire',
  on_streetcar: 'Panneau tramway streetcar',
  on_merge: 'Panneau convergence de voies',
  no_entry: 'Panneau sens interdit',
  speed_50: 'Limitation de vitesse à 50 km/h',
  yield: 'Panneau cédez le passage',
  danger_school: 'Panneau danger école',
  no_overtaking: 'Panneau interdiction de dépasser',
  danger_pedestrian: 'Panneau danger piétons',
  danger_general: 'Panneau autres dangers',
  priority_right: 'Panneau priorité à droite',
  end_no_overtaking: "Panneau fin d'interdiction de dépasser",
  traffic_light: 'Feu tricolore',
  roundabout: 'Panneau carrefour à sens giratoire',
  one_way: 'Panneau sens unique',
  turn_left_mandatory: 'Panneau obligation de tourner à gauche',
};

const SignGraphic: React.FC<SignGraphicProps> = ({ type, subPlate }) => {
  const label = subPlate
    ? `${SIGN_LABELS[type] ?? 'Panneau routier'} — ${subPlate}`
    : SIGN_LABELS[type] ?? 'Panneau de signalisation routière';

  const renderMainSign = () => {
    switch (type) {
    case 'qc_arret':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="29.3,5 70.7,5 95,29.3 95,70.7 70.7,95 29.3,95 5,70.7 5,29.3"
            fill="#B91C1C"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
          <text
            x="50"
            y="60"
            fontSize="21"
            fontWeight="900"
            fill="#FFFFFF"
            textAnchor="middle"
            style={{ fontFamily: 'sans-serif', letterSpacing: '0.5px' }}
          >
            ARRÊT
          </text>
        </svg>
      );

    case 'on_stop':
    case 'stop':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="29.3,5 70.7,5 95,29.3 95,70.7 70.7,95 29.3,95 5,70.7 5,29.3"
            fill="#B91C1C"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
          <text
            x="50"
            y="62"
            fontSize="24"
            fontWeight="900"
            fill="#FFFFFF"
            textAnchor="middle"
            style={{ fontFamily: 'sans-serif', letterSpacing: '1px' }}
          >
            STOP
          </text>
        </svg>
      );

    case 'qc_max_50':
    case 'on_max_80': {
      const value = type === 'on_max_80' ? '80' : '50';
      return (
        <svg width="128" height="144" viewBox="0 0 90 110" role="img" aria-label={label}>
          <rect
            x="5"
            y="5"
            width="80"
            height="100"
            rx="6"
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth="3.5"
          />
          <text
            x="45"
            y="29"
            fontSize="12"
            fontWeight="800"
            fill="#111827"
            textAnchor="middle"
            style={{ fontFamily: 'sans-serif', letterSpacing: '0.5px' }}
          >
            MAXIMUM
          </text>
          <text
            x="45"
            y="78"
            fontSize="44"
            fontWeight="900"
            fill="#111827"
            textAnchor="middle"
            style={{ fontFamily: 'sans-serif' }}
          >
            {value}
          </text>
          <text
            x="45"
            y="96"
            fontSize="10"
            fontWeight="700"
            fill="#374151"
            textAnchor="middle"
            style={{ fontFamily: 'sans-serif' }}
          >
            km/h
          </text>
        </svg>
      );
    }

    case 'qc_no_right_on_red':
      return (
        <svg width="128" height="144" viewBox="0 0 90 110" role="img" aria-label={label}>
          <rect
            x="5"
            y="5"
            width="80"
            height="100"
            rx="6"
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth="3"
          />
          {/* Traffic light top */}
          <rect x="36" y="12" width="18" height="32" rx="4" fill="#18181B" />
          <circle cx="45" cy="20" r="4" fill="#DC2626" />
          <circle cx="45" cy="28" r="3" fill="#52525B" />
          <circle cx="45" cy="36" r="3" fill="#52525B" />
          {/* Prohibited right turn */}
          <circle cx="45" cy="74" r="22" fill="none" stroke="#DC2626" strokeWidth="5" />
          <path
            d="M38,84 L38,71 Q38,65 44,65 L54,65 M50,60 L56,65 L50,70"
            fill="none"
            stroke="#111827"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="30" y1="59" x2="60" y2="89" stroke="#DC2626" strokeWidth="5" />
        </svg>
      );

    case 'qc_school_zone':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,6 92,38 82,92 18,92 8,38"
            fill="#D9F99D"
            stroke="#111827"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <g transform="translate(50, 62) scale(0.75)">
            <circle cx="-14" cy="-20" r="6" fill="#111827" />
            <path
              d="M-14,-13 L-14,10 M-24,-2 L-14,-7 L-4,-2 M-20,24 L-14,10 L-8,24"
              stroke="#111827"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="14" cy="-16" r="5.5" fill="#111827" />
            <path
              d="M14,-10 L14,10 M4,-1 L14,-6 L24,-1 M9,24 L14,10 L19,24"
              stroke="#111827"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );

    case 'qc_slippery':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,5 95,50 50,95 5,50"
            fill="#FACC15"
            stroke="#111827"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="38" y="28" width="24" height="14" rx="4" fill="#111827" />
          <path
            d="M39,46 C34,54 44,60 38,70 M61,46 C56,54 66,60 60,70"
            fill="none"
            stroke="#111827"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'qc_deer':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,5 95,50 50,95 5,50"
            fill="#FACC15"
            stroke="#111827"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M32,64 L36,48 L58,45 L68,36 L73,39 L67,48 L64,66 M42,56 L42,68 M58,54 L58,68 M67,36 L69,28 M67,36 L74,31"
            fill="none"
            stroke="#111827"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'qc_corridor':
      return (
        <svg width="128" height="144" viewBox="0 0 90 110" role="img" aria-label={label}>
          <rect
            x="5"
            y="5"
            width="80"
            height="100"
            rx="6"
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth="3"
          />
          <rect x="12" y="12" width="66" height="22" rx="3" fill="#DC2626" />
          <text
            x="45"
            y="27"
            fontSize="9.5"
            fontWeight="800"
            fill="#FFFFFF"
            textAnchor="middle"
            style={{ fontFamily: 'sans-serif' }}
          >
            CORRIDOR
          </text>
          {/* Emergency car right + lane change arrow left */}
          <rect x="52" y="54" width="18" height="32" rx="3" fill="#DC2626" />
          <path
            d="M34,88 L34,62 Q34,54 24,48 L24,42 M18,48 L24,41 L30,48"
            fill="none"
            stroke="#111827"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'qc_construction':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,5 95,50 50,95 5,50"
            fill="#F97316"
            stroke="#111827"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="52" cy="34" r="6" fill="#111827" />
          <path
            d="M52,41 L46,58 L38,72 M48,54 L60,68 M48,46 L34,54 L26,64"
            stroke="#111827"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="22,72 36,72 29,60" fill="#111827" />
        </svg>
      );

    case 'on_hov':
      return (
        <svg width="128" height="144" viewBox="0 0 90 110" role="img" aria-label={label}>
          <rect
            x="5"
            y="5"
            width="80"
            height="100"
            rx="6"
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth="3.5"
          />
          <polygon points="45,16 62,36 45,56 28,36" fill="none" stroke="#111827" strokeWidth="4.5" />
          <text
            x="45"
            y="78"
            fontSize="16"
            fontWeight="900"
            fill="#111827"
            textAnchor="middle"
            style={{ fontFamily: 'sans-serif' }}
          >
            2+ HOV
          </text>
          <text
            x="45"
            y="95"
            fontSize="9"
            fontWeight="700"
            fill="#374151"
            textAnchor="middle"
            style={{ fontFamily: 'sans-serif' }}
          >
            VOIE RÉSERVÉE
          </text>
        </svg>
      );

    case 'qc_flashing_green':
      return (
        <svg width="144" height="96" viewBox="0 0 140 80" role="img" aria-label={label}>
          <rect x="10" y="16" width="120" height="48" rx="10" fill="#18181B" stroke="#3F3F46" strokeWidth="2.5" />
          <circle cx="36" cy="40" r="12" fill="#451212" />
          <circle cx="70" cy="40" r="12" fill="#452A0A" />
          <circle cx="104" cy="40" r="13" fill="#10B981" />
          <circle cx="104" cy="40" r="18" fill="none" stroke="#10B981" strokeWidth="2" strokeDasharray="4 3" />
        </svg>
      );

    case 'on_yield':
    case 'yield':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="6,15 94,15 50,90"
            fill="#FFFFFF"
            stroke="#B91C1C"
            strokeWidth="10"
            strokeLinejoin="round"
          />
          {type === 'on_yield' && (
            <text
              x="50"
              y="40"
              fontSize="13"
              fontWeight="900"
              fill="#B91C1C"
              textAnchor="middle"
              style={{ fontFamily: 'sans-serif' }}
            >
              YIELD
            </text>
          )}
        </svg>
      );

    case 'on_no_u_turn':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <rect x="8" y="8" width="84" height="84" rx="6" fill="#FFFFFF" stroke="#111827" strokeWidth="3" />
          <circle cx="50" cy="50" r="32" fill="none" stroke="#DC2626" strokeWidth="6" />
          <path
            d="M60,68 L60,44 A10,10 0 0,0 40,44 L40,62 M34,56 L40,63 L46,56"
            fill="none"
            stroke="#111827"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="28" y1="28" x2="72" y2="72" stroke="#DC2626" strokeWidth="6" />
        </svg>
      );

    case 'on_railway':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <line x1="16" y1="16" x2="84" y2="84" stroke="#DC2626" strokeWidth="18" strokeLinecap="round" />
          <line x1="84" y1="16" x2="16" y2="84" stroke="#DC2626" strokeWidth="18" strokeLinecap="round" />
          <line x1="16" y1="16" x2="84" y2="84" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
          <line x1="84" y1="16" x2="16" y2="84" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
        </svg>
      );

    case 'on_merge':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,5 95,50 50,95 5,50"
            fill="#FACC15"
            stroke="#111827"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M44,72 L44,30 M36,38 L44,28 L52,38 M64,68 L44,48"
            fill="none"
            stroke="#111827"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'on_school_bus':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,5 95,50 50,95 5,50"
            fill="#FACC15"
            stroke="#111827"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="30" y="36" width="40" height="24" rx="4" fill="#111827" />
          <rect x="34" y="40" width="12" height="8" rx="1" fill="#FACC15" />
          <rect x="50" y="40" width="16" height="8" rx="1" fill="#FACC15" />
          <circle cx="38" cy="64" r="4.5" fill="#111827" />
          <circle cx="62" cy="64" r="4.5" fill="#111827" />
          <circle cx="36" cy="31" r="3" fill="#DC2626" />
          <circle cx="64" cy="31" r="3" fill="#DC2626" />
        </svg>
      );

    case 'on_streetcar':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,5 95,50 50,95 5,50"
            fill="#FACC15"
            stroke="#111827"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <line x1="36" y1="24" x2="64" y2="24" stroke="#111827" strokeWidth="3" />
          <line x1="50" y1="24" x2="50" y2="34" stroke="#111827" strokeWidth="3" />
          <rect x="34" y="34" width="32" height="30" rx="5" fill="#111827" />
          <rect x="39" y="39" width="22" height="11" rx="2" fill="#FACC15" />
          <circle cx="41" cy="57" r="2.5" fill="#FACC15" />
          <circle cx="59" cy="57" r="2.5" fill="#FACC15" />
          <line x1="34" y1="70" x2="66" y2="70" stroke="#111827" strokeWidth="3.5" />
        </svg>
      );

    case 'no_entry':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <circle cx="50" cy="50" r="45" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="18" y="42" width="64" height="16" rx="2" fill="#FFFFFF" />
        </svg>
      );

    case 'speed_50':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="11" />
          <text
            x="50"
            y="65"
            fontSize="40"
            fontWeight="900"
            fill="#111827"
            textAnchor="middle"
            style={{ fontFamily: 'sans-serif' }}
          >
            50
          </text>
        </svg>
      );

    case 'danger_school':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,6 94,88 6,88"
            fill="#FFFFFF"
            stroke="#B91C1C"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <g transform="translate(50, 60) scale(0.6)">
            <circle cx="-15" cy="-20" r="6" fill="#111827" />
            <path
              d="M-15,-14 L-15,10 M-25,0 L-15,-5 L-5,0 M-20,20 L-15,10 L-10,20"
              stroke="#111827"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="15" cy="-15" r="5" fill="#111827" />
            <path
              d="M15,-10 L15,10 M5,0 L15,-5 L25,0 M10,20 L15,10 L20,20"
              stroke="#111827"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );

    case 'no_overtaking':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="10" />
          <rect x="55" y="31" width="18" height="30" rx="3" fill="#111827" />
          <rect x="27" y="31" width="18" height="30" rx="3" fill="#B91C1C" />
        </svg>
      );

    case 'danger_pedestrian':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,6 94,88 6,88"
            fill="#FFFFFF"
            stroke="#B91C1C"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <g transform="translate(50, 60) scale(0.7)">
            <circle cx="0" cy="-25" r="6" fill="#111827" />
            <path
              d="M0,-18 L0,5 M-10,-5 L0,-10 L10,-5 M-8,20 L0,5 L8,20"
              stroke="#111827"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );

    case 'danger_general':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,6 94,88 6,88"
            fill="#FFFFFF"
            stroke="#B91C1C"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <text
            x="50"
            y="75"
            fontSize="56"
            fontWeight="bold"
            fill="#111827"
            textAnchor="middle"
            style={{ fontFamily: 'sans-serif' }}
          >
            !
          </text>
        </svg>
      );

    case 'priority_right':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,6 94,88 6,88"
            fill="#FFFFFF"
            stroke="#B91C1C"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <g transform="translate(50, 58) scale(0.8)">
            <line x1="-20" y1="-20" x2="20" y2="20" stroke="#111827" strokeWidth="8" strokeLinecap="round" />
            <line x1="20" y1="-20" x2="-20" y2="20" stroke="#111827" strokeWidth="8" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'end_no_overtaking':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#111827" strokeWidth="2.5" />
          <rect x="55" y="31" width="18" height="30" rx="3" fill="#9CA3AF" />
          <rect x="27" y="31" width="18" height="30" rx="3" fill="#9CA3AF" />
          <line x1="24" y1="76" x2="76" y2="24" stroke="#111827" strokeWidth="6" />
        </svg>
      );

    case 'traffic_light':
      return (
        <svg width="72" height="144" viewBox="0 0 50 120" role="img" aria-label={label}>
          <rect x="5" y="5" width="40" height="110" rx="10" fill="#18181B" stroke="#3F3F46" strokeWidth="2" />
          <circle cx="25" cy="25" r="11" fill="#DC2626" />
          <circle cx="25" cy="60" r="11" fill="#D97706" />
          <circle cx="25" cy="95" r="11" fill="#059669" />
        </svg>
      );

    case 'roundabout':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <circle cx="50" cy="50" r="44" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
          <g fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round">
            <path d="M50,20 A30,30 0 1,0 80,50" />
            <path d="M80,50 L70,45 M80,50 L75,60" />
            <path d="M50,20 L60,25 M50,20 L55,10" />
            <path d="M20,50 L25,60 M20,50 L30,45" />
          </g>
        </svg>
      );

    case 'one_way':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <rect x="10" y="10" width="80" height="80" rx="6" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
          <path
            d="M50,30 L50,70 M50,30 L35,45 M50,30 L65,45"
            stroke="#FFFFFF"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );

    case 'turn_left_mandatory':
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <circle cx="50" cy="50" r="44" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
          <path
            d="M50,75 L50,50 A15,15 0 0,0 35,35 L20,35 M20,35 L30,25 M20,35 L30,45"
            stroke="#FFFFFF"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );

    default:
      return (
        <svg width="144" height="144" viewBox="0 0 100 100" role="img" aria-label={label}>
          <polygon
            points="50,6 94,88 6,88"
            fill="#FFFFFF"
            stroke="#B91C1C"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <text x="50" y="70" fontSize="40" fontWeight="bold" fill="#111827" textAnchor="middle">
            !
          </text>
        </svg>
      );
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      {renderMainSign()}
      {subPlate && (
        <div className="px-3 py-1 bg-white border-2 border-slate-900 rounded text-[11px] font-mono font-extrabold text-slate-900 tracking-wide uppercase text-center">
          {subPlate}
        </div>
      )}
    </div>
  );
};

export default SignGraphic;
