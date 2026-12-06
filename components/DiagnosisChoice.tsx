'use client';

import React from 'react';
import { ArrowRight, PawPrint, Wheat } from 'lucide-react';
import type { Language } from '@/lib/types';

interface DiagnosisChoiceProps {
  language: Language;
  onChoose: (domain: 'crop' | 'animal') => void;
}

const COPY = {
  rw: {
    eyebrow: 'UBUFASHA BWA AGROCARE',
    title: 'Ni iki ushaka gusuzuma?',
    subtitle: 'Hitamo icyo ukeneye gufashwaho. Ushobora gufata ifoto ukoresheje telefone cyangwa guhitamo iyo ufite muri Gallery.',
    crop: 'Igihingwa',
    cropDescription: 'Indwara z’ibihingwa, ibibabi, imbuto n’imizi.',
    animal: 'Itungo',
    animalDescription: 'Indwara z’amatungo n’ibimenyetso byagaragaye.',
    action: 'Tangira isuzuma',
    tip: 'Tegura ifoto isobanutse kandi ifite urumuri ruhagije.',
  },
  en: {
    eyebrow: 'AGROCARE SUPPORT',
    title: 'What would you like to check?',
    subtitle: 'Choose what you need help with. Take a photo with your phone or select one from your gallery.',
    crop: 'A crop or plant',
    cropDescription: 'Crop diseases, leaves, fruit and roots.',
    animal: 'An animal',
    animalDescription: 'Livestock health and visible symptoms.',
    action: 'Start assessment',
    tip: 'Prepare a clear photo with enough light.',
  },
  fr: {
    eyebrow: 'ASSISTANCE AGROCARE',
    title: 'Que souhaitez-vous examiner ?',
    subtitle: 'Choisissez le sujet. Prenez une photo avec votre téléphone ou sélectionnez-en une dans la galerie.',
    crop: 'Une culture ou plante',
    cropDescription: 'Maladies des cultures, feuilles, fruits et racines.',
    animal: 'Un animal',
    animalDescription: 'Santé animale et symptômes visibles.',
    action: 'Commencer',
    tip: 'Préparez une photo nette avec suffisamment de lumière.',
  },
} as const;

export function DiagnosisChoice({ language, onChoose }: DiagnosisChoiceProps) {
  const t = COPY[language];

  return (
    <section className="mx-auto w-full max-w-3xl space-y-5 sm:space-y-7">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1453B8]">{t.eyebrow}</p>
        <h1 className="text-2xl font-bold leading-tight tracking-tight text-[#0B0E14] sm:text-3xl">{t.title}</h1>
        <p className="max-w-2xl text-sm leading-6 text-[#526174] sm:text-base">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <button
          type="button"
          onClick={() => onChoose('crop')}
          className="group flex min-h-[168px] w-full flex-col items-start rounded-2xl border border-[#D2DCEB] bg-white p-5 text-left shadow-sm transition hover:border-[#1453B8] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1453B8] active:scale-[0.99] sm:min-h-[190px] sm:p-6"
        >
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6EFFC] text-[#1453B8]">
            <Wheat className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <span className="flex w-full items-center justify-between gap-3 text-lg font-bold text-[#0B0E14]">
            {t.crop}
            <ArrowRight className="h-5 w-5 shrink-0 text-[#1453B8] transition-transform group-hover:translate-x-1" />
          </span>
          <span className="mt-1 text-sm leading-5 text-[#3D4756]">{t.cropDescription}</span>
          <span className="mt-4 text-sm font-semibold text-[#1453B8]">{t.action}</span>
        </button>

        <button
          type="button"
          onClick={() => onChoose('animal')}
          className="group flex min-h-[168px] w-full flex-col items-start rounded-2xl border border-[#D2DCEB] bg-white p-5 text-left shadow-sm transition hover:border-[#1453B8] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1453B8] active:scale-[0.99] sm:min-h-[190px] sm:p-6"
        >
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6EFFC] text-[#0E3E8C]">
            <PawPrint className="h-6 w-6" strokeWidth={1.9} />
          </span>
          <span className="flex w-full items-center justify-between gap-3 text-lg font-bold text-[#0B0E14]">
            {t.animal}
            <ArrowRight className="h-5 w-5 shrink-0 text-[#1453B8] transition-transform group-hover:translate-x-1" />
          </span>
          <span className="mt-1 text-sm leading-5 text-[#3D4756]">{t.animalDescription}</span>
          <span className="mt-4 text-sm font-semibold text-[#1453B8]">{t.action}</span>
        </button>
      </div>

      <p className="rounded-xl bg-[#F0F6F1] px-4 py-3 text-sm leading-5 text-[#42634C]">{t.tip}</p>
    </section>
  );
}
