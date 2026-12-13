export interface BibleTopic {
  bookId: string;
  chapter: number;
  verse: number;
  title: string;
}

/**
 * Títulos de seção (perícopes) exibidos dentro do texto bíblico
 * e na lista lateral de versículos, como nas Bíblias de estudo impressas.
 * Chave: `${bookId}-${chapter}-${verse}`
 */
export const BIBLE_TOPICS: Record<string, string> = {
  // Gênesis
  'gn-1-1': 'A criação dos céus e da terra',
  'gn-1-26': 'A criação do homem à imagem de Deus',
  'gn-2-4': 'O jardim do Éden',
  'gn-2-18': 'A criação da mulher',
  'gn-3-1': 'A queda do homem',
  'gn-3-14': 'O juízo e a promessa de redenção',
  'gn-4-1': 'Caim e Abel',
  'gn-6-9': 'Noé e o dilúvio',
  'gn-9-8': 'A aliança do arco-íris',
  'gn-11-1': 'A torre de Babel',
  'gn-12-1': 'O chamado de Abrão',
  'gn-15-1': 'A aliança de Deus com Abrão',
  'gn-22-1': 'A prova de Abraão com Isaque',
  'gn-28-10': 'O sonho de Jacó em Betel',
  'gn-37-1': 'José e seus irmãos',
  'gn-45-1': 'José se revela aos seus irmãos',

  // Êxodo
  'ex-2-1': 'O nascimento de Moisés',
  'ex-3-1': 'Moisés e a sarça ardente',
  'ex-12-1': 'A primeira Páscoa',
  'ex-14-15': 'A travessia do Mar Vermelho',
  'ex-16-1': 'O maná do céu',
  'ex-20-1': 'Os Dez Mandamentos',

  // Josué & Juízes & Rute
  'js-1-1': 'Deus fortalece a Josué',
  'js-6-1': 'A queda dos muros de Jericó',
  'js-24-14': 'Eu e a minha casa serviremos ao Senhor',
  'rt-1-15': 'A fidelidade de Rute a Noemi',

  // 1 Samuel & 2 Samuel & 1 Reis
  '1sm-3-1': 'O chamado do jovem Samuel',
  '1sm-16-1': 'Davi é ungido rei',
  '1sm-17-1': 'Golias desafia Israel',
  '1sm-17-32': 'Davi enfrenta e vence Golias',
  '1rs-3-5': 'Salomão pede sabedoria',
  '1rs-18-20': 'Elias e os profetas de Baal',
  '1rs-19-11': 'Deus fala a Elias no murmúrio suave',

  // Salmos
  'sl-1-1': 'O caminho dos justos e dos ímpios',
  'sl-19-1': 'Os céus proclamam a glória de Deus',
  'sl-23-1': 'O Senhor é o meu pastor',
  'sl-27-1': 'O Senhor é a minha luz e salvação',
  'sl-46-1': 'Deus é o nosso refúgio e fortaleza',
  'sl-51-1': 'Oração de arrependimento de Davi',
  'sl-91-1': 'A proteção do Altíssimo',
  'sl-100-1': 'Cântico de louvor e gratidão',
  'sl-103-1': 'Bendize, ó minha alma, ao Senhor',
  'sl-119-105': 'A Palavra como lâmpada para os pés',
  'sl-121-1': 'O Senhor é quem te guarda',
  'sl-139-1': 'Deus conhece tudo sobre nós',

  // Provérbios & Eclesiastes
  'pv-3-1': 'Confia no Senhor de todo o coração',
  'ec-3-1': 'Há tempo para todo propósito',

  // Isaías, Jeremias, Daniel, Jonas
  'is-6-1': 'A visão e o chamado de Isaías',
  'is-9-1': 'O Príncipe da Paz prometido',
  'is-40-28': 'Os que esperam no Senhor renovam as forças',
  'is-53-1': 'O Servo Sofredor',
  'jr-29-11': 'Planos de paz e esperança',
  'dn-3-1': 'A fornalha ardente',
  'dn-6-1': 'Daniel na cova dos leões',
  'jn-1-1': 'Jonas foge do chamado de Deus',
  'jn-2-1': 'A oração de Jonas no ventre do peixe',

  // Mateus
  'mt-1-18': 'O nascimento de Jesus Cristo',
  'mt-2-1': 'A visita dos magos do Oriente',
  'mt-3-1': 'A pregação de João Batista',
  'mt-3-13': 'O batismo de Jesus',
  'mt-4-1': 'A tentação de Jesus no deserto',
  'mt-4-18': 'O chamado dos primeiros discípulos',
  'mt-5-1': 'As Bem-Aventuranças',
  'mt-5-13': 'Sal da terra e luz do mundo',
  'mt-6-5': 'Jesus ensina a orar (O Pai Nosso)',
  'mt-6-25': 'Não andeis ansiosos pela vossa vida',
  'mt-7-1': 'Não julgueis',
  'mt-7-24': 'A casa edificada sobre a rocha',
  'mt-8-23': 'Jesus acalma a tempestade',
  'mt-14-13': 'A primeira multiplicação dos pães',
  'mt-14-22': 'Jesus anda sobre as águas',
  'mt-16-13': 'A confissão de Pedro',
  'mt-17-1': 'A transfiguração de Jesus',
  'mt-21-1': 'A entrada triunfal em Jerusalém',
  'mt-26-17': 'A Última Ceia',
  'mt-26-36': 'Jesus no Getsêmani',
  'mt-26-69': 'Pedro nega Jesus',
  'mt-27-32': 'A crucificação de Jesus',
  'mt-28-1': 'A ressurreição de Jesus',
  'mt-28-16': 'A Grande Comissão',

  // Marcos
  'mc-1-9': 'O batismo e a tentação de Jesus',
  'mc-2-1': 'A cura do paralítico',
  'mc-4-35': 'Jesus acalma a tempestade',
  'mc-5-21': 'A filha de Jairo e a mulher do fluxo de sangue',
  'mc-10-46': 'A cura do cego Bartimeu',
  'mc-14-66': 'Pedro nega Jesus',
  'mc-15-21': 'A crucificação de Jesus',
  'mc-16-1': 'A ressurreição de Jesus',

  // Lucas
  'lc-1-26': 'A anunciação a Maria',
  'lc-2-1': 'O nascimento de Jesus em Belém',
  'lc-2-8': 'Os pastores e os anjos',
  'lc-4-1': 'A tentação no deserto',
  'lc-10-25': 'A parábola do Bom Samaritano',
  'lc-10-38': 'Jesus na casa de Marta e Maria',
  'lc-15-1': 'A ovelha perdida',
  'lc-15-11': 'A parábola do Filho Pródigo',
  'lc-19-1': 'Jesus e Zaqueu',
  'lc-22-54': 'Pedro nega Jesus',
  'lc-23-33': 'A crucificação e o ladrão arrependido',
  'lc-24-13': 'Os discípulos no caminho de Emaús',

  // João
  'jo-1-1': 'O Verbo se fez carne',
  'jo-1-19': 'O testemunho de João Batista',
  'jo-1-35': 'Os primeiros discípulos de Jesus',
  'jo-2-1': 'Jesus transforma água em vinho',
  'jo-2-13': 'Jesus purifica o templo',
  'jo-3-1': 'Jesus e Nicodemos',
  'jo-3-16': 'Porque Deus amou o mundo',
  'jo-4-1': 'Jesus e a mulher samaritana',
  'jo-5-1': 'A cura no tanque de Betesda',
  'jo-6-1': 'A multiplicação dos pães',
  'jo-6-22': 'Jesus, o Pão da Vida',
  'jo-8-1': 'A mulher pega em adultério',
  'jo-9-1': 'A cura do cego de nascença',
  'jo-10-1': 'Jesus, o Bom Pastor',
  'jo-11-1': 'A morte e ressurreição de Lázaro',
  'jo-13-1': 'Jesus lava os pés dos discípulos',
  'jo-14-1': 'Eu sou o caminho, a verdade e a vida',
  'jo-15-1': 'A videira verdadeira',
  'jo-17-1': 'A oração sacerdotal de Jesus',
  'jo-18-1': 'A prisão de Jesus',
  'jo-18-15': 'Pedro nega Jesus',
  'jo-18-28': 'Jesus diante de Pilatos',
  'jo-19-17': 'A crucificação de Jesus',
  'jo-20-1': 'O túmulo vazio',
  'jo-20-24': 'Jesus aparece a Tomé',
  'jo-21-15': 'Jesus restaura Pedro',

  // Atos
  'at-1-6': 'A ascensão de Jesus',
  'at-2-1': 'A descida do Espírito Santo no Pentecostes',
  'at-3-1': 'Pedro cura um coxo na porta Formosa',
  'at-9-1': 'A conversão de Saulo no caminho de Damasco',
  'at-16-25': 'Paulo e Silas louvam na prisão',

  // Cartas & Apocalipse
  'rm-5-1': 'Justificados pela fé, temos paz com Deus',
  'rm-8-1': 'Vida no Espírito',
  'rm-8-31': 'Mais que vencedores pelo amor de Cristo',
  'rm-12-1': 'Sacrifício vivo e renovação da mente',
  '1co-13-1': 'O hino ao amor',
  'gl-5-22': 'O fruto do Espírito',
  'ef-6-10': 'A armadura de Deus',
  'fp-4-4': 'Alegria e paz que excede todo entendimento',
  'hb-11-1': 'A galeria dos heróis da fé',
  'tg-1-2': 'Fé provada e sabedoria que vem de Deus',
  '1jo-4-7': 'Deus é amor',
  'ap-1-9': 'A visão do Cristo glorificado',
  'ap-3-20': 'Eis que estou à porta e bato',
  'ap-21-1': 'Novo céu e nova terra',
  'ap-22-1': 'O rio da água da vida e a volta de Jesus',
};

export function getVerseTopic(bookId: string, chapter: number, verse: number): string | undefined {
  return BIBLE_TOPICS[`${bookId}-${chapter}-${verse}`];
}

export function getBookTopics(bookId: string): BibleTopic[] {
  const prefix = `${bookId}-`;
  const list: BibleTopic[] = [];
  for (const [key, title] of Object.entries(BIBLE_TOPICS)) {
    if (key.startsWith(prefix)) {
      const parts = key.split('-');
      const chapter = Number(parts[1]);
      const verse = Number(parts[2]);
      if (chapter && verse) {
        list.push({ bookId, chapter, verse, title });
      }
    }
  }
  return list.sort((a, b) => (a.chapter !== b.chapter ? a.chapter - b.chapter : a.verse - b.verse));
}

export function getAllTopics(): BibleTopic[] {
  return Object.entries(BIBLE_TOPICS).map(([key, title]) => {
    const [bookId, chStr, vStr] = key.split('-');
    return {
      bookId,
      chapter: Number(chStr),
      verse: Number(vStr),
      title,
    };
  });
}
