import { PrayerItem } from '../types';

export const INITIAL_PRAYERS: PrayerItem[] = [
  {
    id: 'pr-1',
    title: 'Paz e Sabedoria para minha Família',
    description: 'Que o Senhor guarde o lar em paz, encha cada coração de amor recíproco e dê discernimento para as decisões de cada dia.',
    category: 'família',
    verseRef: 'Josué 24:15',
    createdAt: Date.now() - 86400000 * 3,
    answered: false,
  },
  {
    id: 'pr-2',
    title: 'Renovação e Força Espiritual',
    description: 'Pela renovação da comunhão diária com a Palavra e vida de oração constante, sem desânimo nas tribulações.',
    category: 'espiritual',
    verseRef: 'Isaías 40:31',
    createdAt: Date.now() - 86400000 * 7,
    answered: true,
    answeredAt: Date.now() - 86400000,
    testimony: 'Deus renovou minhas forças e me concedeu paz profunda para superar as incertezas.',
  },
  {
    id: 'pr-3',
    title: 'Cura e Restauração de Saúde',
    description: 'Suplico pela cura completa, alívio de dores e vigor físico segundo a soberana vontade do Bom Pastor.',
    category: 'saúde',
    verseRef: 'Salmos 103:2-3',
    createdAt: Date.now() - 86400000 * 2,
    answered: false,
  },
  {
    id: 'pr-4',
    title: 'Ação de Graças pelas Bênçãos Recebidas',
    description: 'Agradeço pelo pão de cada dia, pela salvação imerecida em Cristo e pela fidelidade de Deus em todas as estações.',
    category: 'gratidão',
    verseRef: 'Salmos 107:1',
    createdAt: Date.now() - 86400000 * 5,
    answered: true,
    answeredAt: Date.now() - 86400000 * 2,
    testimony: 'O Senhor abriu portas onde não havia caminho e proveu o sustento necessário.',
  },
];
