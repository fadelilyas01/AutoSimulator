import React, { useState } from 'react';
import {
  loadPrivacySettings,
  savePrivacySettings,
  exportLocalUserData,
  eraseAllLocalUserData,
  PrivacySettings,
} from '../utils/privacySettings';
import {
  ArrowLeft,
  ShieldCheck,
  Download,
  Trash2,
  Lock,
  Info,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface PrivacyViewProps {
  onBack: () => void;
  onDataErased: () => void;
}

const PrivacyView: React.FC<PrivacyViewProps> = ({ onBack, onDataErased }) => {
  const [settings, setSettings] = useState<PrivacySettings>(() => loadPrivacySettings());
  const [confirmErase, setConfirmErase] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleToggleAi = () => {
    const updated: PrivacySettings = {
      aiAssistantEnabled: !settings.aiAssistantEnabled,
      updatedAt: new Date().toISOString(),
    };
    setSettings(updated);
    savePrivacySettings(updated);
    setStatusMessage(
      updated.aiAssistantEnabled
        ? 'Conseils vocaux en ligne activés (requêtes anonymisées via serveur sécurisé).'
        : 'Mode 100 % hors-ligne activé : aucune requête réseau ne sera envoyée.'
    );
  };

  const handleExport = () => {
    const json = exportLocalUserData();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `autoecole-donnees-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMessage('Vos données locales ont été exportées au format JSON.');
  };

  const handleErase = () => {
    eraseAllLocalUserData();
    const reset = loadPrivacySettings();
    setSettings(reset);
    setConfirmErase(false);
    onDataErased();
    setStatusMessage('Toutes vos données locales (progression et préférences) ont été supprimées.');
  };

  return (
    <div className="min-h-[100dvh] w-full bg-canvas-bg overflow-x-clip safe-padding">
      <div className="max-w-3xl mx-auto p-4 sm:p-6 md:p-10 pb-12">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] text-sm text-text-secondary hover:text-text-primary transition-colors mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md px-2"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Retour au menu</span>
        </button>

        {/* Header */}
        <div className="pb-6 mb-6 border-b border-border-subtle">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-accent mb-2">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Confidentialité &amp; Loi 25 (Québec)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Confidentialité et gestion de vos données
          </h1>
          <p className="text-sm text-text-secondary mt-1.5 leading-relaxed">
            Cette application est conçue selon le principe de confidentialité par défaut : aucun
            compte n&apos;est requis, aucune donnée personnelle n&apos;est vendue et vous gardez un
            contrôle total sur votre appareil.
          </p>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="mb-6 p-3.5 rounded-xl bg-success/10 border border-success/30 text-text-primary text-sm flex items-center gap-2.5"
          >
            <CheckCircle2 size={18} className="text-success shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="space-y-6">
          {/* 1. User Privacy Controls */}
          <section className="bg-surface border border-border-subtle rounded-xl p-5 sm:p-6 space-y-5">
            <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
              <Lock size={17} className="text-accent" aria-hidden="true" />
              Vos contrôles (Consentement, Portabilité &amp; Effacement)
            </h2>

            {/* Online pedagogical feedback toggle */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-border-subtle">
              <div>
                <div className="text-sm font-semibold text-text-primary">
                  Conseils pédagogiques en ligne
                </div>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  Lorsque cette option est activée, seuls l&apos;événement de conduite ou le texte
                  de la question sont envoyés au serveur sécurisé pour générer un complément
                  pédagogique. Désactivez-la pour utiliser l&apos;application 100 % hors-ligne.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.aiAssistantEnabled}
                aria-label="Activer ou désactiver les conseils pédagogiques en ligne"
                onClick={handleToggleAi}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  settings.aiAssistantEnabled
                    ? 'bg-accent border-accent'
                    : 'bg-surface-elevated border-border-strong'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${
                    settings.aiAssistantEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Export & Delete buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleExport}
                className="flex-1 min-h-[48px] px-4 py-2.5 bg-surface-elevated hover:bg-surface-hover border border-border-subtle rounded-lg text-text-primary text-sm font-semibold transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Download size={16} aria-hidden="true" />
                Exporter mes données (JSON)
              </button>

              {!confirmErase ? (
                <button
                  type="button"
                  onClick={() => setConfirmErase(true)}
                  className="flex-1 min-h-[48px] px-4 py-2.5 bg-danger/15 hover:bg-danger/25 border border-danger/40 rounded-lg text-danger text-sm font-semibold transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Supprimer mes données locales
                </button>
              ) : (
                <div className="flex-1 flex gap-2">
                  <button
                    type="button"
                    onClick={handleErase}
                    className="flex-1 min-h-[48px] px-3 py-2.5 bg-danger hover:bg-danger/90 text-white text-xs font-bold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                  >
                    Confirmer la suppression
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmErase(false)}
                    className="min-h-[48px] px-3 py-2.5 bg-surface-elevated hover:bg-surface-hover border border-border-subtle text-text-secondary text-xs font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Annuler
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 2. Data Inventory */}
          <section className="bg-surface border border-border-subtle rounded-xl p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-bold text-text-primary">
              Quelles données sont enregistrées ?
            </h2>
            <ul className="space-y-2 text-sm text-text-secondary list-disc pl-5 leading-relaxed">
              <li>
                <strong className="text-text-primary">Progression locale uniquement :</strong> vos
                scores aux quiz, vos questions à retravailler et votre préférence IA sont stockés
                uniquement dans le stockage local de votre navigateur ou appareil.
              </li>
              <li>
                <strong className="text-text-primary">Aucune collecte nominative :</strong> nous ne
                collectons ni nom, ni adresse courriel, ni numéro de permis, ni géolocalisation, ni
                identifiant publicitaire.
              </li>
              <li>
                <strong className="text-text-primary">Requêtes pédagogiques anonymisées :</strong>{' '}
                les requêtes au serveur ne contiennent aucune donnée permettant de vous identifier
                et ne sont pas conservées en base de données.
              </li>
            </ul>
          </section>

          {/* 3. Official Independence Notice (Required by Apple & Google Stores) */}
          <section className="bg-surface border border-border-subtle rounded-xl p-5 sm:p-6 space-y-2">
            <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
              <Info size={17} className="text-accent" aria-hidden="true" />
              Avis d&apos;indépendance (SAAQ · MTO)
            </h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              Auto-École Virtuelle est un outil éducatif indépendant conçu pour aider les candidats
              à réviser le Code de la sécurité routière (Québec) et le Highway Traffic Act
              (Ontario). Cette application n&apos;est ni affiliée, ni commanditée, ni approuvée
              officiellement par la <strong>SAAQ</strong>, le <strong>MTO</strong> ou tout organisme
              gouvernemental. Référez-vous toujours aux guides officiels à jour avant votre examen.
            </p>
          </section>

          {/* 4. Loi 25 Privacy Officer & Public Policy Link */}
          <section className="bg-surface border border-border-subtle rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-text-primary">
                Responsable de la protection des renseignements personnels (Loi 25)
              </h2>
              <p className="text-xs text-text-muted mt-1">
                Pour toute question relative à la confidentialité ou à vos droits d&apos;accès,
                consultez la version complète de notre politique publique.
              </p>
            </div>
            <a
              href="/privacy.html"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2 bg-surface-elevated hover:bg-surface-hover border border-border-subtle rounded-lg text-xs font-semibold text-text-primary inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Politique complète</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyView;
