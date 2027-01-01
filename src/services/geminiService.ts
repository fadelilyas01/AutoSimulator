import { GameEvent, Personality } from '../types';
import { parseInstructorResponse } from '../utils/validation';
import { isAiAssistantEnabled } from '../utils/privacySettings';

const API_BASE = '/api/instructor';
const REQUEST_TIMEOUT_MS = 8000;
const FEEDBACK_COOLDOWN_MS = 2200;
const MAX_TRANSIENT_RETRIES = 1;
const RETRYABLE_STATUSES = new Set([502, 503, 504]);

let lastFeedbackTimestamp = 0;

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const id = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(id);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

const LOCAL_FALLBACKS: Record<Personality, Record<GameEvent, string>> = {
  strict: {
    [GameEvent.START]: "Allez, on démarre proprement. Regarde tes rétros et reste concentré.",
    [GameEvent.CRASH]: "Collision ! Il faut garder tes distances de sécurité en permanence.",
    [GameEvent.SPEEDING]: "Attention à ta vitesse ! Lève le pied et respecte la limitation.",
    [GameEvent.STOP_SIGN_IGNORED]: "Feu rouge ou arrêt non respecté ! C'est une faute éliminatoire.",
    [GameEvent.GOOD_STOP]: "Bon arrêt, c'est comme ça qu'on sécurise une intersection.",
    [GameEvent.IDLE_TOO_LONG]: "Ne reste pas bloqué sur la chaussée, reprends la circulation.",
    [GameEvent.LANE_CHANGE_NO_SIGNAL]: "Clignotant et maintien de voie ! Vérifie toujours ta trajectoire.",
    [GameEvent.SIGN_PASSED]: "Panneau repéré, adapte immédiatement ton allure.",
    [GameEvent.SIGN_COLLISION]: "Tu as percuté un panneau ! Recentre ton véhicule sur la voie.",
    [GameEvent.HORN_USED]: "Le klaxon est réservé au danger immédiat en agglomération.",
    [GameEvent.PEDESTRIAN_HIT]: "Arrêt d'urgence ! Un piéton a toujours la priorité absolue.",
  },
  zen: {
    [GameEvent.START]: "Prends une grande respiration, on démarre tranquillement ensemble.",
    [GameEvent.CRASH]: "Pas de panique, on reprend calmement en gardant plus de marge devant.",
    [GameEvent.SPEEDING]: "Lève doucement le pied, tu te sentiras plus serein à la bonne allure.",
    [GameEvent.STOP_SIGN_IGNORED]: "Oups, pense à anticiper l'arrêt au prochain feu ou panneau.",
    [GameEvent.GOOD_STOP]: "Très bien, un arrêt tout en douceur et bien anticipé.",
    [GameEvent.IDLE_TOO_LONG]: "Quand tu es prêt, tu peux accélérer progressivement.",
    [GameEvent.LANE_CHANGE_NO_SIGNAL]: "Garde bien tes mains stables sur le volant et pense au clignotant.",
    [GameEvent.SIGN_PASSED]: "Bien vu le panneau, ajuste ton allure tranquillement.",
    [GameEvent.SIGN_COLLISION]: "On respire, recentre-toi doucement au milieu de ta voie.",
    [GameEvent.HORN_USED]: "Garde ton calme, on n'utilise le klaxon qu'en cas de danger.",
    [GameEvent.PEDESTRIAN_HIT]: "Ralentis bien avant chaque passage piéton pour anticiper en sérénité.",
  },
  technical: {
    [GameEvent.START]: "Passage en Drive engagé. Dose l'accélérateur pour une mise en mouvement fluide.",
    [GameEvent.CRASH]: "Impact frontal : la distance d'arrêt augmente avec le carré de la vitesse.",
    [GameEvent.SPEEDING]: "Vitesse excessive : ta distance de freinage dépasse ta marge de sécurité.",
    [GameEvent.STOP_SIGN_IGNORED]: "Franchissement interdit : amorce le freinage plus tôt pour stopper avant la ligne.",
    [GameEvent.GOOD_STOP]: "Décélération progressive et arrêt précis avant la ligne d'effet.",
    [GameEvent.IDLE_TOO_LONG]: "Véhicule immobilisé inutilement : relance le moteur en douceur.",
    [GameEvent.LANE_CHANGE_NO_SIGNAL]: "Écart de trajectoire détecté : corrige l'angle de braquage et signale.",
    [GameEvent.SIGN_PASSED]: "Signalisation enregistrée : ajuste ton régime moteur en conséquence.",
    [GameEvent.SIGN_COLLISION]: "Sortie d'axe latéral : maintiens ton véhicule centré dans la voie.",
    [GameEvent.HORN_USED]: "Avertisseur sonore activé : usage strictement limité au danger immédiat.",
    [GameEvent.PEDESTRIAN_HIT]: "Collision usager vulnérable : anticipe l'énergie cinétique dès le passage piéton.",
  },
};

async function postToProxy(
  endpoint: string,
  payload: Record<string, unknown>,
  externalSignal?: AbortSignal
): Promise<string | null> {
  if (!isAiAssistantEnabled()) {
    return null;
  }

  for (let attempt = 0; attempt <= MAX_TRANSIENT_RETRIES; attempt++) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const onExternalAbort = () => controller.abort();
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (response.ok) {
        const data: unknown = await response.json();
        return parseInstructorResponse(data);
      }

      if (attempt < MAX_TRANSIENT_RETRIES && RETRYABLE_STATUSES.has(response.status)) {
        const jitterMs = 250 * 2 ** attempt + Math.floor(Math.random() * 150);
        await sleepWithAbort(jitterMs, externalSignal);
        continue;
      }

      return null;
    } catch {
      if (externalSignal?.aborted || attempt >= MAX_TRANSIENT_RETRIES) {
        return null;
      }
      try {
        await sleepWithAbort(300 + Math.floor(Math.random() * 150), externalSignal);
      } catch {
        return null;
      }
    } finally {
      window.clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    }
  }

  return null;
}

export const getInstructorFeedback = async (
  event: GameEvent,
  context: string,
  personality: Personality = 'strict',
  signal?: AbortSignal
): Promise<string> => {
  const fallback = LOCAL_FALLBACKS[personality][event];
  const now = Date.now();
  const isCritical =
    event === GameEvent.CRASH ||
    event === GameEvent.PEDESTRIAN_HIT ||
    event === GameEvent.STOP_SIGN_IGNORED;

  if (!isCritical && now - lastFeedbackTimestamp < FEEDBACK_COOLDOWN_MS) {
    return fallback;
  }
  lastFeedbackTimestamp = now;

  const aiText = await postToProxy('/feedback', { event, context, personality }, signal);
  return aiText ?? fallback;
};

export const getProactiveTip = async (
  upcomingElement: 'traffic_light' | 'stop_sign' | 'pedestrian_crossing' | 'speed_zone' | 'roundabout',
  distanceMeters: number,
  currentSpeed: number,
  personality: Personality = 'strict',
  signal?: AbortSignal
): Promise<string> => {
  const aiText = await postToProxy(
    '/tip',
    { upcomingElement, distanceMeters, currentSpeed, personality },
    signal
  );
  return aiText ?? '';
};

export const getScenarioExplanation = async (
  scenario: string,
  correctAnswer: string,
  personality: Personality = 'strict',
  signal?: AbortSignal
): Promise<string> => {
  const aiText = await postToProxy(
    '/explain',
    { scenario, correctAnswer, personality },
    signal
  );
  return aiText ?? '';
};

export const evaluateSession = async (
  infractions: GameEvent[],
  durationSeconds: number,
  distanceMeters: number,
  personality: Personality = 'strict',
  signal?: AbortSignal
): Promise<string> => {
  const aiText = await postToProxy(
    '/evaluate',
    { infractions, durationSeconds, distanceMeters, personality },
    signal
  );

  if (aiText) return aiText;
  return infractions.length === 0
    ? 'Excellente session sans aucune infraction. Continue avec cette régularité.'
    : `Session terminée avec ${infractions.length} point(s) d'attention. Travaille ton anticipation sur les zones à risque.`;
};
