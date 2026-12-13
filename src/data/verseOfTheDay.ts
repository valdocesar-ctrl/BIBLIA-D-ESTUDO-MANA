import oliveDawnImg from '../assets/images/verse_bg_olive_dawn_1794583879442.jpg';
import stillWatersImg from '../assets/images/verse_bg_still_waters_1794583878776.jpg';
import desertStarsImg from '../assets/images/verse_bg_desert_stars_1794583879332.jpg';
import cedarLightImg from '../assets/images/verse_bg_cedar_light_1794583879813.jpg';

export type VerseIllustrationId = 'olive-dawn' | 'still-waters' | 'desert-stars' | 'cedar-light';

export interface VerseIllustrationOption {
  id: VerseIllustrationId;
  label: string;
  imageUrl: string;
}

export const VERSE_ILLUSTRATIONS: Record<VerseIllustrationId, VerseIllustrationOption> = {
  'olive-dawn': {
    id: 'olive-dawn',
    label: 'Amanhecer nas Oliveiras',
    imageUrl: oliveDawnImg,
  },
  'still-waters': {
    id: 'still-waters',
    label: 'Águas Tranquilas',
    imageUrl: stillWatersImg,
  },
  'desert-stars': {
    id: 'desert-stars',
    label: 'Céu Estrelado',
    imageUrl: desertStarsImg,
  },
  'cedar-light': {
    id: 'cedar-light',
    label: 'Luz nos Cedros',
    imageUrl: cedarLightImg,
  },
};

export const VERSE_ILLUSTRATION_LIST: VerseIllustrationOption[] = [
  VERSE_ILLUSTRATIONS['olive-dawn'],
  VERSE_ILLUSTRATIONS['still-waters'],
  VERSE_ILLUSTRATIONS['desert-stars'],
  VERSE_ILLUSTRATIONS['cedar-light'],
];

export interface DailyVerse {
  id: string;
  reference: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  theme: string;
  reflection: string;
  prayer: string;
  illustrationId: VerseIllustrationId;
}

export const DAILY_VERSES: DailyVerse[] = [
  {
    id: 'fp-4-6-7',
    reference: 'Filipenses 4:6-7',
    bookId: 'fp',
    bookName: 'Filipenses',
    chapter: 4,
    verse: 6,
    text: 'Não andem ansiosos por coisa alguma, mas em tudo, pela oração e súplicas, e com ação de graças, apresentem seus pedidos a Deus. E a paz de Deus, que excede todo o entendimento, guardará os seus corações e as suas mentes em Cristo Jesus.',
    theme: 'Paz e Tranquilidade',
    reflection: 'A verdadeira paz bíblica não é a ausência de desafios, mas a presença real do Deus da paz. Quando você transforma suas preocupações em oração de gratidão, o coração descansa.',
    prayer: 'Pai Celeste, entrego todas as minhas inquietações aos Teus cuidados. Troco a minha ansiedade pela Tua paz que excede o entendimento humano. Guarda meu coração e meus pensamentos hoje. Amém.',
    illustrationId: 'olive-dawn',
  },
  {
    id: 'sl-23-1',
    reference: 'Salmos 23:1-3',
    bookId: 'sl',
    bookName: 'Salmos',
    chapter: 23,
    verse: 1,
    text: 'O Senhor é o meu pastor; de nada terei falta. Em verdes pastagens faz-me repousar e conduz-me a águas tranquilas; restaura-me o vigor. Guia-me pelas veredas da justiça por amor do seu nome.',
    theme: 'Cuidado e Provisão',
    reflection: 'Deus conhece o caminho à frente mesmo quando você só enxerga a neblina. O Bom Pastor caminha ao seu lado para alimentar sua alma, guiar seus passos e renovar suas forças.',
    prayer: 'Senhor Jesus, meu Bom Pastor, confio que nada me faltará. Guia minhas decisões hoje e acalma as águas do meu interior. Descanso na Tua proteção e na Tua fidelidade. Amém.',
    illustrationId: 'still-waters',
  },
  {
    id: 'is-40-31',
    reference: 'Isaías 40:31',
    bookId: 'is',
    bookName: 'Isaías',
    chapter: 40,
    verse: 31,
    text: 'Mas aqueles que esperam no Senhor renovam as suas forças. Voam alto como águias; correm e não ficam exaustos, andam e não se cansam.',
    theme: 'Renovação e Esperança',
    reflection: 'Esperar no Senhor não é inércia, é confiança ativa. Quando as forças humanas se esgotam, começa a manifestação da força sobrenatural do Espírito Santo em você.',
    prayer: 'Deus Todo-Poderoso, renova minhas forças neste momento. Que eu não dependa do meu próprio braço, mas da Tua graça inesgotável para voar acima de qualquer tempestade. Amém.',
    illustrationId: 'cedar-light',
  },
  {
    id: 'rm-8-38-39',
    reference: 'Romanos 8:38-39',
    bookId: 'rm',
    bookName: 'Romanos',
    chapter: 8,
    verse: 38,
    text: 'Pois estou convencido de que nem morte nem vida, nem anjos nem demônios, nem o presente nem o futuro, nem quaisquer poderes, nem altura nem profundidade, nem qualquer outra coisa na criação será capaz de nos separar do amor de Deus que está em Cristo Jesus, nosso Senhor.',
    theme: 'Amor Inabalável',
    reflection: 'Nada no universo tem o poder de romper o elo de amor eterno que Deus forjou com você através da cruz de Cristo. Você é amado de forma incondicional e definitiva.',
    prayer: 'Obrigado, meu Deus, por um amor que nunca falha e nunca desiste de mim. Que a certeza deste amor lance fora todo o medo e me encha de coragem para viver plenamente hoje. Amém.',
    illustrationId: 'desert-stars',
  },
  {
    id: 'jr-29-11',
    reference: 'Jeremias 29:11',
    bookId: 'jr',
    bookName: 'Jeremias',
    chapter: 29,
    verse: 11,
    text: 'Porque sou eu que conheço os planos que tenho para vocês, diz o Senhor, planos de fazê-los prosperar e não de causar dano, planos de dar a vocês esperança e um futuro.',
    theme: 'Destino e Propósito',
    reflection: 'Deus não faz rascunhos da sua história. Os planos dEle foram desenhados com sabedoria e amor. Mesmo nos momentos de incerteza, o Senhor está tecendo o seu futuro com graça.',
    prayer: 'Senhor, descanso na certeza de que o meu futuro está seguro em Tuas mãos. Alinha os meus anseios aos Teus propósitos perfeitos e renova a minha esperança a cada amanhecer. Amém.',
    illustrationId: 'olive-dawn',
  },
  {
    id: 'jo-14-27',
    reference: 'João 14:27',
    bookId: 'jo',
    bookName: 'João',
    chapter: 14,
    verse: 27,
    text: 'Deixo-lhes a paz; a minha paz lhes dou. Não lha dou como o mundo a dá. Não se perturbe o seu coração, nem tenham medo.',
    theme: 'Paz Interior',
    reflection: 'A paz de Jesus não depende de circunstâncias favoráveis, mas da certeza de Sua soberania. Ele é o Príncipe da Paz dentro do seu barco em meio à tormenta.',
    prayer: 'Jesus amado, recebo a Tua paz santa e verdadeira. Repreendo a perturbação e o temor que tentam me afligir. Reina em meu lar, em minha mente e em todo o meu ser. Amém.',
    illustrationId: 'still-waters',
  },
  {
    id: 'pv-3-5-6',
    reference: 'Provérbios 3:5-6',
    bookId: 'pv',
    bookName: 'Provérbios',
    chapter: 3,
    verse: 5,
    text: 'Confie no Senhor de todo o seu coração e não se apoie em seu próprio entendimento; reconheça o Senhor em todos os seus caminhos, e ele endireitará as suas veredas.',
    theme: 'Sabedoria e Direção',
    reflection: 'A sabedoria bíblica começa quando entregamos o controle nas mãos de Deus. Confiar totalmente é permitir que Ele seja o guia soberano de cada passo e escolha.',
    prayer: 'Senhor da Sabedoria, coloco meus caminhos diante de Ti. Não quero caminhar pela minha própria vista, mas pela Tua luz. Dirige meus passos e faz prosperar a obra das minhas mãos. Amém.',
    illustrationId: 'cedar-light',
  },
  {
    id: 'js-1-9',
    reference: 'Josué 1:9',
    bookId: 'js',
    bookName: 'Josué',
    chapter: 1,
    verse: 9,
    text: 'Não fui eu que ordenei a você? Seja forte e corajoso! Não se apavore nem desanime, pois o Senhor, o seu Deus, estará com você por onde você andar.',
    theme: 'Coragem e Presença de Deus',
    reflection: 'A coragem bíblica não é a ausência de receio, mas a convicção inabalável de que Deus é maior que qualquer gigante. Você nunca está sozinho na batalha.',
    prayer: 'Deus Soberano, fortalece meu espírito. Afasta o desânimo e o receio. Ajuda-me a avançar com intrepidez sabendo que a Tua presença vai adiante de mim abrindo portas. Amém.',
    illustrationId: 'desert-stars',
  },
  {
    id: 'sl-91-1-2',
    reference: 'Salmos 91:1-2',
    bookId: 'sl',
    bookName: 'Salmos',
    chapter: 91,
    verse: 1,
    text: 'Aquele que habita no abrigo do Altíssimo e descansa à sombra do Todo-Poderoso pode dizer ao Senhor: Tu és o meu refúgio e a minha fortaleza, o meu Deus, em quem confio.',
    theme: 'Refúgio e Proteção Divina',
    reflection: 'Viver no esconderijo do Altíssimo é manter comunhão contínua com Deus. Sob Suas asas protetoras encontramos abrigo seguro contra todas as intempéries da vida.',
    prayer: 'Altíssimo Deus, achego-me à Tua presença e me abrigo debaixo de Tuas asas. Tu és minha rocha inabalável e meu escudo protetor. Em Ti repousa todo o meu coração. Amém.',
    illustrationId: 'desert-stars',
  },
  {
    id: 'mt-11-28-29',
    reference: 'Mateus 11:28-29',
    bookId: 'mt',
    bookName: 'Mateus',
    chapter: 11,
    verse: 28,
    text: 'Venham a mim, todos os que estão cansados e sobrecarregados, e eu lhes darei descanso. Tomem sobre vocês o meu jugo e aprendam de mim, pois sou manso e humilde de coração, e vocês encontrarão descanso para as suas almas.',
    theme: 'Alívio e Descanso na Alma',
    reflection: 'Jesus não oferece apenas alívio passageiro, Ele oferece descanso profundo para a alma. Ao nos achegarmos a Ele, trocamos o fardo pesado da vida pela leveza de Sua graça.',
    prayer: 'Amado Salvador, venho a Ti com todas as minhas cargas e cansaço. Deposito aos Teus pés cada peso que não fui chamado a carregar. Dá descanso à minha alma e renova meu ânimo. Amém.',
    illustrationId: 'still-waters',
  },
  {
    id: '2co-12-9',
    reference: '2 Coríntios 12:9',
    bookId: '2co',
    bookName: '2 Coríntios',
    chapter: 12,
    verse: 9,
    text: 'Mas ele me disse: A minha graça te basta, pois o meu poder se aperfeiçoa na fraqueza. Portanto, de boa vontade me gloriarei nas minhas fraquezas, para que o poder de Cristo habite em mim.',
    theme: 'Graça Suficiente',
    reflection: 'A graça de Deus é suficiente para suprir cada uma de suas carências. Quando nos sentimos frágeis, é exatamente aí que o poder de Cristo opera com maior majestade.',
    prayer: 'Senhor Jesus, obrigado porque a Tua graça é mais que suficiente para o dia de hoje. Quando minhas forças faltarem, que o Teu poder se manifeste gloriosamente na minha vida. Amém.',
    illustrationId: 'cedar-light',
  },
  {
    id: 'lm-3-22-23',
    reference: 'Lamentações 3:22-23',
    bookId: 'lm',
    bookName: 'Lamentações',
    chapter: 3,
    verse: 22,
    text: 'Graças ao grande amor do Senhor é que não somos consumidos, pois as suas misericórdias são inesgotáveis. Renovam-se a cada manhã; grande é a sua fidelidade!',
    theme: 'Fidelidade e Misericórdia',
    reflection: 'Cada novo amanhecer é um testemunho vivo da misericórdia de Deus renovada para nós. O passado ficou para trás; hoje é um novo dia cheio do favor divino.',
    prayer: 'Fiel Senhor, rendo graças pelo Teu amor infinito. Obrigado pela nova porção de misericórdia e perdão derramada sobre mim nesta manhã. Grande e sublime é a Tua fidelidade! Amém.',
    illustrationId: 'olive-dawn',
  },
];

/**
 * Gets the verse of the day based on today's calendar date so everyone gets
 * a consistent, beautiful daily verse that changes at midnight.
 */
export function getTodayVerse(): DailyVerse {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);

  const index = Math.abs(dayOfYear) % DAILY_VERSES.length;
  return DAILY_VERSES[index];
}

/**
 * Gets a random inspiring verse from the collection
 */
export function getRandomVerse(excludeId?: string): DailyVerse {
  const pool = excludeId ? DAILY_VERSES.filter((v) => v.id !== excludeId) : DAILY_VERSES;
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex] || DAILY_VERSES[0];
}
