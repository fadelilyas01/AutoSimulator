import React, { useState } from 'react';
import { RoadSceneType } from '../../types';

interface RoadSceneGraphicProps {
  scene: RoadSceneType;
}

const PHOTO_SCENES: Partial<Record<RoadSceneType, string>> = {
  school_bus_undivided: '/scenes/school-bus.jpg',
  roundabout_2lane: '/scenes/roundabout.jpg',
  four_way_stop: '/scenes/four-way-stop.jpg',
  emergency_corridor: '/scenes/emergency-corridor.jpg',
  winter_skid: '/scenes/winter-ice.jpg',
};

const SCENE_LABELS: Record<RoadSceneType, string> = {
  four_way_stop: 'Intersection à quatre arrêts avec véhicule VOUS et véhicule A à droite',
  roundabout_2lane: 'Carrefour giratoire avec véhicule déjà sur l’anneau',
  school_bus_undivided: 'Autobus scolaire feux rouges clignotants sur route sans terre-plein',
  school_bus_divided: 'Autobus scolaire sur boulevard divisé par un terre-plein central',
  emergency_corridor: 'Corridor de sécurité autour d’un véhicule d’urgence sur l’accotement',
  truck_blind_spot: 'Camion semi-remorque tournant à droite et zone d’angle mort',
  mirror_cyclist: 'Vue rétroviseur latéral montrant un cycliste en approche',
  highway_merge: 'Insertion sur autoroute depuis une voie d’accélération',
  streetcar_stop: 'Tramway arrêté avec portes ouvertes sans îlot piéton',
  uncontrolled_crosswalk: 'Passage pour piétons avec piéton engagé',
  broken_traffic_light: 'Intersection avec feux de circulation éteints',
  winter_skid: 'Route enneigée et glacée en courbe avec distance de freinage',
};

const RoadSceneGraphic: React.FC<RoadSceneGraphicProps> = ({ scene }) => {
  const label = SCENE_LABELS[scene];
  const photoSrc = PHOTO_SCENES[scene];
  const [imgFailed, setImgFailed] = useState(false);

  if (photoSrc && !imgFailed) {
    return (
      <div className="w-full rounded-xl overflow-hidden border border-border-subtle bg-cockpit-bg relative">
        <img
          src={photoSrc}
          alt={label}
          onError={() => setImgFailed(true)}
          className="w-full h-52 sm:h-64 object-cover block"
          loading="lazy"
        />
        <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-cockpit-bg/85 backdrop-blur-sm text-[11px] font-mono text-white">
          Vue conducteur réaliste
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-xl overflow-hidden border border-border-subtle bg-[#1B2028]">
      <svg
        viewBox="0 0 360 200"
        className="w-full h-auto block"
        role="img"
        aria-label={label}
      >
        {/* Background terrain */}
        <rect width="360" height="200" fill="#1B2A24" />

        {scene === 'four_way_stop' && (
          <>
            {/* Crossroad */}
            <rect x="130" y="0" width="100" height="200" fill="#2A303B" />
            <rect x="0" y="55" width="360" height="90" fill="#2A303B" />
            {/* Yellow center lines */}
            <line x1="180" y1="0" x2="180" y2="55" stroke="#FACC15" strokeWidth="2.5" />
            <line x1="180" y1="145" x2="180" y2="200" stroke="#FACC15" strokeWidth="2.5" />
            <line x1="0" y1="100" x2="130" y2="100" stroke="#FACC15" strokeWidth="2.5" />
            <line x1="230" y1="100" x2="360" y2="100" stroke="#FACC15" strokeWidth="2.5" />
            {/* Stop lines */}
            <line x1="182" y1="145" x2="228" y2="145" stroke="#F1F3F5" strokeWidth="4" />
            <line x1="230" y1="57" x2="230" y2="98" stroke="#F1F3F5" strokeWidth="4" />
            <line x1="132" y1="55" x2="178" y2="55" stroke="#F1F3F5" strokeWidth="4" />
            <line x1="130" y1="102" x2="130" y2="143" stroke="#F1F3F5" strokeWidth="4" />
            {/* Stop signs */}
            <circle cx="240" cy="156" r="8" fill="#DC2626" stroke="#FFF" strokeWidth="1.5" />
            <circle cx="240" cy="44" r="8" fill="#DC2626" stroke="#FFF" strokeWidth="1.5" />
            <circle cx="120" cy="44" r="8" fill="#DC2626" stroke="#FFF" strokeWidth="1.5" />
            <circle cx="120" cy="156" r="8" fill="#DC2626" stroke="#FFF" strokeWidth="1.5" />
            {/* Player car (bottom, going up) */}
            <rect x="193" y="154" width="24" height="38" rx="5" fill="#10B981" />
            <text x="205" y="177" fontSize="8" fontWeight="800" fill="#111317" textAnchor="middle">VOUS</text>
            {/* Car A on right (arrived same time) */}
            <rect x="242" y="65" width="38" height="24" rx="5" fill="#3B82F6" />
            <text x="261" y="80" fontSize="9" fontWeight="800" fill="#FFF" textAnchor="middle">A</text>
            {/* Direction arrows */}
            <path d="M205 148 L205 126 M200 131 L205 125 L210 131" stroke="#10B981" strokeWidth="2.5" fill="none" />
            <path d="M236 77 L214 77 M219 72 L213 77 L219 82" stroke="#3B82F6" strokeWidth="2.5" fill="none" />
          </>
        )}

        {scene === 'roundabout_2lane' && (
          <>
            <rect x="148" y="0" width="64" height="200" fill="#2A303B" />
            <rect x="0" y="68" width="360" height="64" fill="#2A303B" />
            <circle cx="180" cy="100" r="64" fill="#2A303B" />
            <circle cx="180" cy="100" r="28" fill="#1B2A24" stroke="#9CA3AF" strokeWidth="2" />
            <circle cx="180" cy="100" r="46" fill="none" stroke="#F1F3F5" strokeWidth="1.5" strokeDasharray="6 6" />
            {/* Car A already in roundabout (left) */}
            <rect x="128" y="92" width="18" height="28" rx="4" fill="#F59E0B" transform="rotate(-25 137 106)" />
            <text x="137" y="109" fontSize="9" fontWeight="800" fill="#111" textAnchor="middle">A</text>
            {/* Player entering from bottom */}
            <rect x="184" y="164" width="22" height="30" rx="4" fill="#10B981" />
            <text x="195" y="182" fontSize="7.5" fontWeight="800" fill="#111" textAnchor="middle">VOUS</text>
            {/* Counter-clockwise flow arrow */}
            <path d="M150 64 A42 42 0 0 0 142 126" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
          </>
        )}

        {(scene === 'school_bus_undivided' || scene === 'school_bus_divided') && (
          <>
            <rect x="0" y="34" width="360" height="132" fill="#2A303B" />
            {scene === 'school_bus_undivided' ? (
              <line x1="0" y1="100" x2="360" y2="100" stroke="#FACC15" strokeWidth="3" />
            ) : (
              <>
                <rect x="0" y="90" width="360" height="20" fill="#1B2A24" stroke="#9CA3AF" strokeWidth="1.5" />
                <text x="180" y="103" fontSize="8" fontWeight="700" fill="#B4BCC8" textAnchor="middle">
                  TERRE-PLEIN CENTRAL
                </text>
              </>
            )}
            {/* School bus (top lane) */}
            <rect x="140" y="46" width="88" height="32" rx="5" fill="#FACC15" stroke="#111" strokeWidth="1.5" />
            <text x="184" y="65" fontSize="9" fontWeight="800" fill="#111" textAnchor="middle">AUTOBUS</text>
            {/* Flashing red lights */}
            <circle cx="144" cy="46" r="5" fill="#EF4444" />
            <circle cx="224" cy="46" r="5" fill="#EF4444" />
            <circle cx="144" cy="78" r="5" fill="#EF4444" />
            {/* Player car approaching opposite direction */}
            <rect x="64" y="122" width="42" height="24" rx="5" fill="#10B981" />
            <text x="85" y="137" fontSize="8" fontWeight="800" fill="#111" textAnchor="middle">VOUS</text>
            <path d="M112 134 L138 134 M133 129 L139 134 L133 139" stroke="#10B981" strokeWidth="2.5" fill="none" />
          </>
        )}

        {scene === 'emergency_corridor' && (
          <>
            <rect x="0" y="30" width="360" height="140" fill="#2A303B" />
            <line x1="0" y1="80" x2="360" y2="80" stroke="#F1F3F5" strokeWidth="2" strokeDasharray="14 10" />
            <line x1="0" y1="130" x2="360" y2="130" stroke="#F1F3F5" strokeWidth="3" />
            {/* Police / Tow truck on shoulder */}
            <rect x="210" y="138" width="54" height="24" rx="4" fill="#1D4ED8" stroke="#FFF" strokeWidth="1" />
            <circle cx="232" cy="150" r="4" fill="#EF4444" />
            <circle cx="242" cy="150" r="4" fill="#38BDF8" />
            <text x="237" y="176" fontSize="8" fontWeight="700" fill="#F1F3F5" textAnchor="middle">URGENCE / DÉPANNEUSE</text>
            {/* Player changing lane left */}
            <rect x="70" y="92" width="42" height="24" rx="5" fill="#10B981" />
            <text x="91" y="107" fontSize="8" fontWeight="800" fill="#111" textAnchor="middle">VOUS</text>
            <path d="M118 104 Q155 104 172 56 L220 56" fill="none" stroke="#10B981" strokeWidth="2.5" strokeDasharray="6 4" />
            <path d="M214 51 L222 56 L214 61" fill="none" stroke="#10B981" strokeWidth="2.5" />
          </>
        )}

        {scene === 'truck_blind_spot' && (
          <>
            <rect x="70" y="0" width="150" height="200" fill="#2A303B" />
            <rect x="70" y="50" width="290" height="90" fill="#2A303B" />
            {/* Blind spot zone */}
            <polygon points="168,55 218,55 218,170 168,170" fill="rgba(220,38,38,0.28)" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="193" y="155" fontSize="7.5" fontWeight="800" fill="#FCA5A5" textAnchor="middle">ANGLE MORT</text>
            {/* Semi-truck */}
            <rect x="122" y="42" width="42" height="122" rx="4" fill="#94A3B8" stroke="#111" strokeWidth="1.5" />
            <text x="143" y="108" fontSize="9" fontWeight="800" fill="#111" textAnchor="middle">CAMION</text>
            {/* Right turn arrow */}
            <path d="M143 42 Q143 18 195 18 L245 78" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
            {/* Player behind/right */}
            <rect x="180" y="102" width="24" height="38" rx="4" fill="#10B981" />
            <text x="192" y="124" fontSize="7.5" fontWeight="800" fill="#111" textAnchor="middle">VOUS</text>
          </>
        )}

        {scene === 'mirror_cyclist' && (
          <>
            {/* Cockpit dark frame */}
            <rect width="360" height="200" fill="#111317" />
            {/* Side mirror housing */}
            <rect x="185" y="34" width="150" height="110" rx="18" fill="#1E293B" stroke="#475569" strokeWidth="4" />
            <rect x="195" y="44" width="130" height="90" rx="12" fill="#2A303B" />
            {/* Bike lane inside mirror */}
            <line x1="255" y1="44" x2="235" y2="134" stroke="#10B981" strokeWidth="2" strokeDasharray="5 4" />
            {/* Cyclist in mirror */}
            <circle cx="275" cy="78" r="7" fill="#FACC15" />
            <line x1="275" y1="85" x2="275" y2="108" stroke="#FACC15" strokeWidth="3.5" />
            <circle cx="275" cy="116" r="8" fill="none" stroke="#F1F3F5" strokeWidth="2.5" />
            <text x="260" y="164" fontSize="9" fontWeight="700" fill="#B4BCC8" textAnchor="middle">RÉTROVISEUR LATÉRAL</text>
            {/* Car door diagram left */}
            <rect x="26" y="46" width="120" height="100" rx="8" fill="#181B21" stroke="#3D4554" strokeWidth="2" />
            <text x="86" y="92" fontSize="10" fontWeight="700" fill="#F1F3F5" textAnchor="middle">PORTIÈRE</text>
            <text x="86" y="110" fontSize="8.5" fill="#10B981" textAnchor="middle">Piste cyclable à côté</text>
          </>
        )}

        {scene === 'highway_merge' && (
          <>
            <rect x="0" y="25" width="360" height="100" fill="#2A303B" />
            <polygon points="0,175 180,125 360,125 360,155 180,155 0,200" fill="#2A303B" />
            <line x1="0" y1="75" x2="360" y2="75" stroke="#F1F3F5" strokeWidth="2" strokeDasharray="14 10" />
            <line x1="175" y1="125" x2="320" y2="125" stroke="#F1F3F5" strokeWidth="2" strokeDasharray="8 6" />
            {/* Traffic at 100 km/h */}
            <rect x="95" y="90" width="40" height="22" rx="4" fill="#64748B" />
            <rect x="235" y="90" width="40" height="22" rx="4" fill="#64748B" />
            <text x="180" y="55" fontSize="10" fontWeight="700" fill="#B4BCC8" textAnchor="middle">AUTOROUTE · 100 km/h</text>
            {/* Player merging */}
            <rect x="115" y="146" width="38" height="20" rx="4" fill="#10B981" transform="rotate(-12 134 156)" />
            <text x="134" y="159" fontSize="7.5" fontWeight="800" fill="#111" textAnchor="middle">VOUS</text>
            <path d="M156 146 Q185 135 205 102" fill="none" stroke="#10B981" strokeWidth="2.5" strokeDasharray="5 4" />
          </>
        )}

        {scene === 'streetcar_stop' && (
          <>
            <rect x="0" y="30" width="360" height="140" fill="#2A303B" />
            {/* Rails */}
            <line x1="0" y1="58" x2="360" y2="58" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="0" y1="84" x2="360" y2="84" stroke="#94A3B8" strokeWidth="1.5" />
            {/* Streetcar */}
            <rect x="145" y="48" width="120" height="42" rx="6" fill="#DC2626" stroke="#FFF" strokeWidth="1.5" />
            <text x="205" y="73" fontSize="9.5" fontWeight="800" fill="#FFF" textAnchor="middle">STREETCAR</text>
            {/* Passengers exiting to curb */}
            <circle cx="195" cy="112" r="5" fill="#FACC15" />
            <circle cx="215" cy="126" r="5" fill="#FACC15" />
            <line x1="0" y1="158" x2="360" y2="158" stroke="#F1F3F5" strokeWidth="3" />
            <text x="285" y="180" fontSize="8" fill="#B4BCC8" textAnchor="middle">TROTTOIR</text>
            {/* Player behind */}
            <rect x="65" y="114" width="44" height="24" rx="5" fill="#10B981" />
            <text x="87" y="129" fontSize="8" fontWeight="800" fill="#111" textAnchor="middle">VOUS</text>
            {/* 2m stop line */}
            <line x1="130" y1="96" x2="130" y2="156" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="5 4" />
            <text x="130" y="176" fontSize="8" fontWeight="700" fill="#FCA5A5" textAnchor="middle">≥ 2 m</text>
          </>
        )}

        {scene === 'uncontrolled_crosswalk' && (
          <>
            <rect x="0" y="40" width="360" height="120" fill="#2A303B" />
            <line x1="0" y1="100" x2="360" y2="100" stroke="#FACC15" strokeWidth="2.5" />
            {/* Zebra stripes */}
            {[50, 72, 94, 116, 138].map((y) => (
              <rect key={y} x="200" y={y} width="32" height="12" fill="#F1F3F5" />
            ))}
            {/* Pedestrian stepping in */}
            <circle cx="216" cy="144" r="7" fill="#FACC15" />
            <text x="216" y="176" fontSize="8.5" fontWeight="700" fill="#FACC15" textAnchor="middle">PIÉTON ENGAGÉ</text>
            {/* Player approaching */}
            <rect x="75" y="114" width="46" height="26" rx="5" fill="#10B981" />
            <text x="98" y="130" fontSize="8" fontWeight="800" fill="#111" textAnchor="middle">VOUS</text>
          </>
        )}

        {scene === 'broken_traffic_light' && (
          <>
            <rect x="130" y="0" width="100" height="200" fill="#2A303B" />
            <rect x="0" y="55" width="360" height="90" fill="#2A303B" />
            {/* Dark traffic light box */}
            <rect x="150" y="84" width="60" height="24" rx="5" fill="#111317" stroke="#64748B" strokeWidth="2" />
            <circle cx="164" cy="96" r="5" fill="#27272A" />
            <circle cx="180" cy="96" r="5" fill="#27272A" />
            <circle cx="196" cy="96" r="5" fill="#27272A" />
            <text x="180" y="74" fontSize="8.5" fontWeight="800" fill="#FCA5A5" textAnchor="middle">FEU ÉTEINT (PANNE)</text>
            {/* Player */}
            <rect x="192" y="154" width="24" height="36" rx="5" fill="#10B981" />
            <text x="204" y="175" fontSize="7.5" fontWeight="800" fill="#111" textAnchor="middle">VOUS</text>
          </>
        )}

        {scene === 'winter_skid' && (
          <>
            <rect width="360" height="200" fill="#1E293B" />
            {/* Snow-covered road */}
            <rect x="0" y="42" width="360" height="116" fill="#334155" />
            <line x1="0" y1="100" x2="360" y2="100" stroke="#94A3B8" strokeWidth="2" strokeDasharray="10 10" />
            {/* Ice patches */}
            <ellipse cx="195" cy="120" rx="48" ry="18" fill="rgba(186,230,253,0.35)" />
            <text x="195" y="123" fontSize="8.5" fontWeight="800" fill="#E0F2FE" textAnchor="middle">GLACE NOIRE</text>
            {/* Distance bracket */}
            <line x1="115" y1="74" x2="250" y2="74" stroke="#38BDF8" strokeWidth="2" />
            <text x="182" y="66" fontSize="9" fontWeight="700" fill="#BAE6FD" textAnchor="middle">MARGE 4 à 6+ SEC</text>
            {/* Player & car ahead */}
            <rect x="65" y="110" width="44" height="24" rx="5" fill="#10B981" />
            <text x="87" y="125" fontSize="8" fontWeight="800" fill="#111" textAnchor="middle">VOUS</text>
            <rect x="258" y="110" width="44" height="24" rx="5" fill="#94A3B8" />
          </>
        )}
      </svg>
    </div>
  );
};

export default RoadSceneGraphic;
