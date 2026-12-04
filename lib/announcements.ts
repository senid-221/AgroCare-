import type { Language } from './types';

export type AnnouncementKind = 'input-support' | 'product' | 'notice';

export interface Announcement {
  id: string;
  kind: AnnouncementKind;
  /** Higher numbers win when several announcements are unseen. */
  priority: number;
  title: Record<Language, string>;
  body: Record<Language, string>;
  actionLabel?: Record<Language, string>;
  href?: string;
  /**
   * Required whenever the text quotes a discount, price or subsidy figure, and must name
   * the RAB/MINAGRI or partner source the figure came from. Without it the entry is skipped,
   * so an unverified offer can never be shown to a farmer.
   */
  verifiedSource?: string;
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'sns-input-support',
    kind: 'input-support',
    priority: 30,
    title: {
      rw: 'Ifumbire n’imbuto: ubufasha bwa SNS',
      en: 'Fertilizer and seed support through SNS',
      fr: 'Engrais et semences : appui via SNS',
    },
    body: {
      rw: 'Smart Nkunganire System (SNS) itanga ubufasha ku ifumbire n’imbuto ku bahinzi babyemerewe. Ingano n’igiciro bihinduka buri mwaka kandi bitandukana ku karere. Baza Agronome w’Umurenge cyangwa Agro-dealer wemejwe ibiciro by’uyu mwaka mbere yo kugura.',
      en: 'The Smart Nkunganire System (SNS) supports approved farmers with fertilizer and seed. Amounts and prices change each season and differ by district. Ask your Sector Agronomist or an approved agro-dealer for this season’s figures before you buy.',
      fr: 'Le Smart Nkunganire System (SNS) appuie les agriculteurs agréés en engrais et semences. Les montants et prix changent chaque saison et selon le district. Demandez les chiffres de la saison à votre Agronome de secteur ou à un agro-dealer agréé avant d’acheter.',
    },
    actionLabel: {
      rw: 'Reba uburyo bwo kubona ubufasha',
      en: 'See how to get support',
      fr: 'Voir comment obtenir l’appui',
    },
    href: 'https://www.rab.gov.rw/',
  },
  {
    id: 'agrocare-offline-advisory',
    kind: 'notice',
    priority: 20,
    title: {
      rw: 'AgroCare ikora aho uri',
      en: 'AgroCare works where you are',
      fr: 'AgroCare fonctionne là où vous êtes',
    },
    body: {
      rw: 'Suzuma indwara z’ibihingwa n’amatungo ukoresheje ifoto cyangwa ibimenyetso, ubone inama z’ibanze mu Kinyarwanda, Icyongereza cyangwa Igifaransa. Ibisubizo ni ubufasha bwo gufata icyemezo, si icyemezo cya Agronome cyangwa Veterineri.',
      en: 'Assess crop and livestock problems from a photo or a list of signs, and get first guidance in Kinyarwanda, English or French. Answers support your decision; they do not replace an Agronomist or a Veterinarian.',
      fr: 'Évaluez les problèmes des cultures et du bétail à partir d’une photo ou de signes, et recevez un premier conseil en kinyarwanda, anglais ou français. Les réponses appuient votre décision sans remplacer un Agronome ou un Vétérinaire.',
    },
  },
];

const QUOTED_FIGURE = /(?:\d+\s?%|\d[\d.,]*\s?(?:RWF|FRW|rwf|frw|USD|\$|€))/;

/** An announcement quoting a figure without a named source is never shown. */
export function isPublishable(announcement: Announcement): boolean {
  const text = Object.values(announcement.title).concat(Object.values(announcement.body)).join(' ');
  if (!QUOTED_FIGURE.test(text)) return true;
  return Boolean(announcement.verifiedSource && announcement.verifiedSource.trim().length >= 8);
}

/** Returns the highest-priority publishable announcement the farmer has not dismissed yet. */
export function pickAnnouncement(seenIds: string[]): Announcement | null {
  const seen = new Set(seenIds);
  const candidates = ANNOUNCEMENTS
    .filter((item) => !seen.has(item.id) && isPublishable(item))
    .sort((a, b) => b.priority - a.priority);
  return candidates[0] || null;
}
