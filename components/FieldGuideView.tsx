'use client';

import React from 'react';
import { Camera, Sun, ZoomIn, ShieldCheck, Leaf, PawPrint, ArrowRight, AlertTriangle } from 'lucide-react';
import type { Language } from '@/lib/types';

interface FieldGuideViewProps {
  language: Language;
  onStartCheck: () => void;
}

const COPY = {
  rw: {
    eyebrow: 'AGROCARE · UBUMENYI BW’IMIRIMA',
    title: 'Uko wafata ifoto nziza no gusuzuma ubuzima bw’igihingwa cyangwa itungo',
    subtitle: 'Kurikiza izi nama mbere yo kohereza ifoto. Ifoto isobanutse n’amakuru y’ingenzi bifasha isuzuma ry’ibanze rya AI.',
    start: 'Tangira isuzuma',
    tipsTitle: 'Inama zo gufata ifoto',
    tips: [
      ['Fatira ahari urumuri rwiza', 'Fatira hanze ku manywa. Irinde igicucu cyijimye n’urumuri rukabije rutuma ibara ritagaragara neza.', 'sun'],
      ['Egera igice gifite ikibazo', 'Fata ifoto yegereye ikibabi, uruti, uruhu, ijisho cyangwa ikirenge cy’itungo kugira ngo utuntu duto tugaragare.', 'zoom'],
      ['Garagaza igice kirwaye n’ikizima', 'Shyiramo igice cyagize ikibazo n’ikindi kigaragara neza kugira ngo haboneke itandukaniro.', 'camera'],
      ['Rinda umutekano wawe', 'Karaba intoki n’ibikoresho. Irinde kwimura cyangwa kuvanga itungo rikekwaho indwara n’andi.', 'shield'],
    ],
    prepareTitle: 'Mbere yo gutangira isuzuma',
    cropTitle: 'Ku bihingwa',
    cropItems: ['Fata ifoto y’igihingwa cyose n’iyegereye ikibabi cyangiritse.', 'Vuga igihe ibimenyetso byatangiriye n’uko byakwirakwiriye.', 'Andika ubwoko bw’igihingwa n’akarere kirimo.'],
    animalTitle: 'Ku matungo',
    animalItems: ['Vuga ubwoko bw’itungo, imyaka n’ibimenyetso wabonye.', 'Tanga igihe indwara imaze n’umubare w’amatungo arwaye.', 'Ntugashyire ubuzima bw’itungo mu kaga ushaka gufata ifoto.'],
    warningTitle: 'Icyitonderwa cy’ingenzi',
    warning: 'Isuzuma rya AI ni ubufasha bw’ibanze, ntirisimbura umuganga w’amatungo cyangwa umuhanga mu buhinzi. Iyo ikibazo gikomeye, hamagara inzobere ako kanya. Ntukoreshe imiti cyangwa ngo ugenere urugero utabanje kugisha inama inzobere.',
  },
  en: {
    eyebrow: 'AGROCARE · FIELD GUIDE',
    title: 'How to capture a useful photo and prepare for a crop or livestock check',
    subtitle: 'Follow these tips before uploading a photo. Clear images and relevant details support a better preliminary AI assessment.',
    start: 'Start a health check',
    tipsTitle: 'Photo-taking tips',
    tips: [
      ['Use good daylight', 'Take photos outdoors in daylight. Avoid deep shadows and harsh glare that hide true colors.', 'sun'],
      ['Get close to the affected area', 'Capture the leaf, stem, skin, eye, or hoof closely enough to show small details.', 'zoom'],
      ['Show affected and healthy areas', 'Include both the damaged area and a nearby healthy area to make changes easier to compare.', 'camera'],
      ['Protect your safety', 'Wash hands and tools. Avoid moving or mixing an animal suspected of having an infectious disease.', 'shield'],
    ],
    prepareTitle: 'Before you start a check',
    cropTitle: 'For crops',
    cropItems: ['Take one photo of the whole plant and a close-up of the affected leaf or stem.', 'Describe when the signs began and whether they are spreading.', 'Provide the crop type and district.'],
    animalTitle: 'For livestock',
    animalItems: ['Provide the animal species, age, and observed signs.', 'State how long the problem has lasted and how many animals are affected.', 'Never put yourself or the animal at risk to take a photo.'],
    warningTitle: 'Important safety note',
    warning: 'An AI assessment is preliminary guidance, not a veterinary or agronomic diagnosis. Contact a qualified professional promptly for serious problems. Do not use medicines or choose doses without professional advice.',
  },
  fr: {
    eyebrow: 'AGROCARE · GUIDE DE TERRAIN',
    title: 'Comment prendre une bonne photo et préparer une évaluation des cultures ou du bétail',
    subtitle: 'Suivez ces conseils avant d’envoyer une photo. Des images nettes et des informations utiles facilitent l’évaluation préliminaire par IA.',
    start: 'Commencer une évaluation',
    tipsTitle: 'Conseils pour les photos',
    tips: [
      ['Utilisez la lumière du jour', 'Prenez les photos à l’extérieur. Évitez les ombres fortes et les reflets qui masquent les couleurs.', 'sun'],
      ['Approchez-vous de la zone touchée', 'Photographiez de près la feuille, la tige, la peau, l’œil ou le sabot pour montrer les détails.', 'zoom'],
      ['Montrez les zones saines et atteintes', 'Incluez la partie endommagée et une partie saine à proximité pour faciliter la comparaison.', 'camera'],
      ['Protégez votre sécurité', 'Lavez les mains et les outils. Évitez de déplacer ou de mélanger un animal suspecté d’être contagieux.', 'shield'],
    ],
    prepareTitle: 'Avant de commencer',
    cropTitle: 'Pour les cultures',
    cropItems: ['Prenez une photo de la plante entière et un gros plan de la feuille ou tige atteinte.', 'Indiquez quand les signes ont commencé et s’ils se propagent.', 'Précisez la culture et le district.'],
    animalTitle: 'Pour le bétail',
    animalItems: ['Indiquez l’espèce, l’âge et les signes observés.', 'Précisez la durée du problème et le nombre d’animaux touchés.', 'Ne mettez jamais votre sécurité ou celle de l’animal en danger pour une photo.'],
    warningTitle: 'Consigne de sécurité importante',
    warning: 'L’évaluation par IA est une aide préliminaire et ne remplace pas un vétérinaire ou un agronome. Contactez rapidement un professionnel en cas de problème grave. N’utilisez pas de médicaments et ne choisissez pas de dose sans conseil professionnel.',
  },
} as const;

const ICONS = [Sun, ZoomIn, Camera, ShieldCheck];

export function FieldGuideView({ language, onStartCheck }: FieldGuideViewProps) {
  const t = COPY[language];

  return (
    <section aria-labelledby="field-guide-title" className="mx-auto w-full max-w-5xl space-y-7">
      <header className="max-w-3xl space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1453B8]">{t.eyebrow}</p>
        <h1 id="field-guide-title" className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">{t.title}</h1>
        <p className="text-sm leading-relaxed text-[#475569] sm:text-base">{t.subtitle}</p>
        <button type="button" onClick={onStartCheck} className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#1453B8] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0E3E8C]">
          {t.start}<ArrowRight className="h-4 w-4" />
        </button>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#0F172A] sm:text-xl">{t.tipsTitle}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {t.tips.map((tip, index) => {
            const Icon = ICONS[index];
            return (
              <article key={tip[0]} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4FB] text-[#1453B8]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-[#0F172A]">{tip[0]}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">{tip[1]}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#0F172A] sm:text-xl">{t.prepareTitle}</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <article className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2 text-[#1453B8]"><Leaf className="h-5 w-5" /><h3 className="font-semibold text-[#0F172A]">{t.cropTitle}</h3></div>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#475569]">{t.cropItems.map((item) => <li key={item}>{item}</li>)}</ul>
          </article>
          <article className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2 text-[#1453B8]"><PawPrint className="h-5 w-5" /><h3 className="font-semibold text-[#0F172A]">{t.animalTitle}</h3></div>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#475569]">{t.animalItems.map((item) => <li key={item}>{item}</li>)}</ul>
          </article>
        </div>
      </section>

      <aside className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
        <div><h2 className="font-semibold">{t.warningTitle}</h2><p className="mt-1 text-sm leading-relaxed">{t.warning}</p></div>
      </aside>
    </section>
  );
}
