import { Jurisdiction, JurisdictionConfig } from '../types';

export const JURISDICTIONS: Record<Jurisdiction, JurisdictionConfig> = {
  qc: {
    id: 'qc',
    name: 'Québec — SAAQ',
    shortName: 'QC (SAAQ)',
    authority: 'SAAQ · Classe 5',
    subtitle: 'Code de la sécurité routière & borne d’examen théorique officielle',
    pointsMode: 'demerit',
    maxPoints: 4,
    pointsLabel: "Points d'inaptitude",
    examTitle: 'Examen officiel SAAQ (Borne)',
    examDurationSeconds: 45 * 60,
    examSummary: '64 questions (16+16+32) · 75 % requis par section · Correction à la fin',
    sections: [
      { id: 'csr', label: 'Code de la sécurité routière', passThresholdPct: 75, targetCount: 16 },
      { id: 'signalisation', label: 'Signalisation routière', passThresholdPct: 75, targetCount: 16 },
      { id: 'comportements', label: 'Comportements sécuritaires', passThresholdPct: 75, targetCount: 32 },
    ],
  },
  on: {
    id: 'on',
    name: 'Ontario — MTO G1',
    shortName: 'ON (G1)',
    authority: 'MTO · Permis G1',
    subtitle: 'Highway Traffic Act & borne d’examen écrit DriveTest G1',
    pointsMode: 'demerit',
    maxPoints: 6,
    pointsLabel: 'Demerit points',
    examTitle: 'Examen officiel MTO G1',
    examDurationSeconds: 30 * 60,
    examSummary: '40 questions (20+20) · 80 % requis par section · Correction à la fin',
    sections: [
      { id: 'rules', label: 'Règles de la route (Rules)', passThresholdPct: 80, targetCount: 20 },
      { id: 'signs', label: 'Signalisation (Road Signs)', passThresholdPct: 80, targetCount: 20 },
    ],
  },
  fr: {
    id: 'fr',
    name: 'France — Code',
    shortName: 'FR (Code)',
    authority: 'Code de la route · Permis B',
    subtitle: 'Entraînement général et examen blanc (5 fautes max)',
    pointsMode: 'license',
    maxPoints: 12,
    pointsLabel: 'Permis',
    examTitle: 'Examen blanc Code',
    examDurationSeconds: 35 * 60,
    examSummary: '40 questions · 35 min · 5 fautes maximum',
    sections: [
      { id: 'general', label: 'Épreuve théorique générale', passThresholdPct: 87.5, targetCount: 40 },
    ],
  },
};

export const JURISDICTION_LIST: JurisdictionConfig[] = [
  JURISDICTIONS.qc,
  JURISDICTIONS.on,
  JURISDICTIONS.fr,
];
