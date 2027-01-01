import { OfficialQuestion } from '../types';

type RawFR = [string, string, string, string, [string, string, string, string], number, string, string];

const RAW_FR_EXTRA: RawFR[] = [
  ['fr_ext_1', 'circulation', 'Permis probatoire · Points', 'Combien de points possède un jeune conducteur au début de sa période probatoire en France ?', ['12 points', '6 points (qui augmentent chaque année sans infraction jusqu’à 12)', '8 points', '4 points'], 1, 'En France, le permis probatoire débute à 6 points (+2 pts/an en filière classique, +3 pts/an en conduite accompagnée).', 'Code de la route, art. L223-1'],
  ['fr_ext_2', 'circulation', 'Autoroute · Temps sec', 'Quelle est la vitesse maximale sur autoroute par temps sec pour un conducteur titulaire d’un permis définitif en France ?', ['110 km/h', '130 km/h (110 km/h en probatoire ou par temps de pluie)', '120 km/h', '140 km/h'], 1, 'La limite sur autoroute est de 130 km/h par temps sec (110 km/h par temps de pluie ou en période probatoire).', 'Code de la route, art. R413-2'],
  ['fr_ext_3', 'circulation', 'Route bidirectionnelle sans séparateur', 'Quelle est la vitesse maximale par défaut sur une route bidirectionnelle hors agglomération sans séparateur central en France ?', ['70 km/h', '80 km/h (ou 90 km/h si le département l’a relevée et signalée)', '100 km/h', '110 km/h'], 1, 'La vitesse maximale générale hors agglomération sur route sans séparateur est de 80 km/h sauf signalisation locale à 90 km/h.', 'Code de la route, art. R413-2'],
  ['fr_ext_4', 'situations', 'Alcoolémie · Permis définitif', 'Quel est le taux d’alcool maximal toléré pour un conducteur confirmé en France ?', ['0,2 g/l', '0,5 g/l de sang (0,25 mg/l d’air expiré) — 0,2 g/l en probatoire', '0,8 g/l', '1,0 g/l'], 1, 'La limite est fixée à 0,5 g/l de sang pour les conducteurs confirmés et 0,2 g/l pour les permis probatoires.', 'Code de la route, art. R234-1'],
  ['fr_ext_5', 'circulation', 'Équipement obligatoire à bord', 'Quels équipements de sécurité sont obligatoires à bord d’une voiture en France ?', ['Un extincteur', 'Un gilet de haute visibilité accessible dans l’habitacle et un triangle de présignalisation', 'Des chaînes toute l’année', 'Une trousse médicale'], 1, 'Le gilet jaune doit être rangé à portée de main (habitacle) et le triangle dans le coffre.', 'Code de la route, art. R416-19'],
  ['fr_ext_6', 'partage', 'Corridor de sécurité France', 'En France, un véhicule d’intervention (patrouilleur autoroutier, dépanneuse) est arrêté sur la bande d’arrêt d’urgence feux allumés. Que impose la règle du corridor de sécurité ?', ['Maintenir 130 km/h', 'Ralentir, s’écarter au maximum et changer de voie dès que possible', 'Klaxonner', 'S’arrêter sur la voie de droite'], 1, 'Inscrit au Code de la route depuis 2018 (art. R412-11-1), le corridor de sécurité protège les agents sur la route.', 'Code de la route, art. R412-11-1'],
  ['fr_ext_7', 'circulation', 'Bande d’arrêt d’urgence', 'Dans quel cas est-il autorisé de s’arrêter sur la bande d’arrêt d’urgence d’une autoroute ?', ['Pour téléphoner', 'Uniquement en cas de panne, d’accident ou de malaise grave', 'Pour consulter une carte', 'Pour faire une pause café'], 1, 'L’arrêt sur la BAU est strictement réservé aux situations d’urgence absolue.', 'Code de la route, art. R421-7'],
  ['fr_ext_8', 'situations', 'Feu de brouillard arrière', 'Quand est-il autorisé d’allumer le feu de brouillard arrière en France ?', ['Dès qu’il pleut légèrement', 'Uniquement par temps de brouillard ou de chute de neige (jamais sous la pluie car il éblouit)', 'Toute la nuit', 'Dans les tunnels'], 1, 'Le feu de brouillard arrière est très éblouissant : il est interdit par temps de pluie et réservé au brouillard et à la neige.', 'Code de la route, art. R416-7'],
  ['fr_ext_9', 'circulation', 'Contrôle technique · Première échéance', 'Quand doit être effectué le premier contrôle technique d’une voiture neuve en France ?', ['Au bout de 2 ans', 'Dans les 6 mois précédant le 4e anniversaire de la première mise en circulation (puis tous les 2 ans)', 'Au bout de 5 ans', 'Tous les ans'], 1, 'Le premier contrôle technique intervient avant les 4 ans du véhicule, puis tous les 2 ans.', 'Code de la route, art. R323-22'],
  ['fr_ext_10', 'partage', 'Angle mort poids lourd', 'En France, un autocollant « Attention Angles Morts » figure sur les camions et bus de plus de 3,5 tonnes. Où se situent les principaux angles morts ?', ['Uniquement derrière', 'À l’avant immédiat, à l’arrière et surtout sur les côtés droit et gauche du véhicule lourd', 'Uniquement à gauche', 'Il n’y en a pas grâce aux rétroviseurs'], 1, 'Ne restez jamais dans les zones latérales ou juste devant la cabine d’un poids lourd.', 'Code de la route, art. R313-32-1'],
  ['fr_ext_11', 'situations', 'Distance de sécurité · Tunnel', 'En tunnel en France, quelle distance minimale de sécurité faut-il généralement maintenir avec le véhicule devant ?', ['10 mètres', 'Au moins la distance indiquée (souvent 50 à 150 m, matérialisée par des balises bleues lumineuses)', '5 mètres', '20 mètres'], 1, 'Les diodes bleues espacées régulièrement dans les tunnels aident à respecter l’intervalle de sécurité minimal.', 'Sécurité routière — Tunnels'],
  ['fr_ext_12', 'circulation', 'Téléphone tenu en main', 'Quelle est la sanction en France pour l’usage d’un téléphone tenu en main au volant ?', ['1 point', 'Amende forfaitaire de 135 € et retrait de 3 points (rétention possible du permis en cas d’infraction cumulée)', '2 points', 'Avertissement'], 1, 'Tenir son téléphone en main ou porter une oreillette est sanctionné de 135 € et 3 points.', 'Code de la route, art. R412-6-1'],
  ['fr_ext_13', 'circulation', 'Ligne de dissuasion', 'À quoi sert une ligne discontinue très rapprochée (ligne de dissuasion) hors agglomération ?', ['Interdire totalement tout dépassement', 'Autoriser uniquement le dépassement des véhicules très lents (tracteurs, cyclistes) si la visibilité le permet', 'Indiquer une voie de bus', 'Indiquer un virage obligatoire'], 1, 'La ligne de dissuasion permet de dépasser un véhicule très lent sans bloquer la circulation tout en dissuadant les dépassements longs.', 'Signalisation horizontale'],
  ['fr_ext_14', 'partage', 'Zone de rencontre', 'En France, quelle est la vitesse maximale autorisée dans une zone de rencontre ?', ['30 km/h', '20 km/h avec priorité absolue aux piétons sur toute la chaussée', '10 km/h', '40 km/h'], 1, 'Dans une zone de rencontre, la limite est de 20 km/h et les piétons sont prioritaires partout.', 'Code de la route, art. R110-2'],
  ['fr_ext_15', 'situations', 'Pneus · Profondeur minimale des sculptures', 'Quelle est la profondeur minimale légale des rainures principales d’un pneu de voiture en France ?', ['0,5 mm', '1,6 mm (repérée par le témoin d’usure)', '3,0 mm', '5,0 mm'], 1, 'En dessous de 1,6 mm, le pneu est illégal et le risque d’aquaplanage explose.', 'Code de la route, art. R314-1'],
];

export const FRANCE_EXTRA_BANK: OfficialQuestion[] = RAW_FR_EXTRA.map(
  ([id, category, tag, question, options, correctIndex, explanation, reference]) => ({
    id,
    jurisdiction: 'fr',
    section: 'general',
    category,
    realLifeTag: `Code FR · ${tag}`,
    question,
    options,
    correctIndex,
    explanation,
    reference,
    timeLimit: 12,
    difficulty: 'moyen',
  })
);
