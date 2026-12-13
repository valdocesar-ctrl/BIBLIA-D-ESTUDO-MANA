/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CrossReference {
  targetBookId: string;
  targetBookName: string;
  targetChapter: number;
  targetVerse?: number;
  relationType:
    | 'Cumprimento Messiânico'
    | 'Passagem Paralela'
    | 'Citação do Antigo Testamento'
    | 'Aliança & Promessa'
    | 'Profecia'
    | 'Doutrina & Teologia'
    | 'Contexto Histórico';
  previewText: string;
  note: string;
}

// Canonical cross-reference index by passage key `bookId-chapter` or `bookId-chapter-verse`
export const CROSS_REFERENCES_MAP: Record<string, CrossReference[]> = {
  // João 1
  'jo-1-1': [
    {
      targetBookId: 'gn',
      targetBookName: 'Gênesis',
      targetChapter: 1,
      targetVerse: 1,
      relationType: 'Passagem Paralela',
      previewText: 'No princípio, criou Deus os céus e a terra.',
      note: 'Conexão direta com a criação primal: o Verbo é anterior a todas as coisas.',
    },
    {
      targetBookId: 'cl',
      targetBookName: 'Colossenses',
      targetChapter: 1,
      targetVerse: 16,
      relationType: 'Doutrina & Teologia',
      previewText: 'Pois nele foram criadas todas as coisas nos céus e na terra.',
      note: 'Cristo como o agente e sustentador de toda a criação divina.',
    },
    {
      targetBookId: '1jo',
      targetBookName: '1 João',
      targetChapter: 1,
      targetVerse: 1,
      relationType: 'Passagem Paralela',
      previewText: 'O que era desde o princípio, o que ouvimos, o que vimos com os nossos olhos.',
      note: 'O testemunho apostólico de João acerca do Verbo eterno da vida.',
    },
  ],
  'jo-1-14': [
    {
      targetBookId: 'ex',
      targetBookName: 'Êxodo',
      targetChapter: 33,
      targetVerse: 18,
      relationType: 'Cumprimento Messiânico',
      previewText: 'Moisés rogou: Mostra-me a tua glória!',
      note: 'Em Cristo, o Deus invisível tabernacula entre nós e revela Sua glória plena.',
    },
    {
      targetBookId: 'fp',
      targetBookName: 'Filipenses',
      targetChapter: 2,
      targetVerse: 7,
      relationType: 'Doutrina & Teologia',
      previewText: 'Antes, a si mesmo se esvaziou, assumindo a forma de servo.',
      note: 'A doutrina da encarnação: a kenosis de Cristo por amor à humanidade.',
    },
  ],
  'jo-1-29': [
    {
      targetBookId: 'is',
      targetBookName: 'Isaías',
      targetChapter: 53,
      targetVerse: 7,
      relationType: 'Cumprimento Messiânico',
      previewText: 'Como um cordeiro levado ao matadouro, não abriu a sua boca.',
      note: 'João Batista identifica Jesus como o Servo Sofredor profetizado por Isaías.',
    },
    {
      targetBookId: 'ex',
      targetBookName: 'Êxodo',
      targetChapter: 12,
      targetVerse: 3,
      relationType: 'Aliança & Promessa',
      previewText: 'Tomará cada um um cordeiro, segundo as casas dos pais.',
      note: 'O cordeiro pascal que livrou Israel da morte prefigura o sacrifício de Cristo.',
    },
  ],

  // João 2 (Transformação da água em vinho)
  'jo-2': [
    {
      targetBookId: 'is',
      targetBookName: 'Isaías',
      targetChapter: 25,
      targetVerse: 6,
      relationType: 'Profecia',
      previewText: 'O Senhor dos Exércitos dará neste monte a todos os povos um banquete de vinhos finos.',
      note: 'O banquete messiânico dos fins dos tempos é inaugurado em Caná da Galileia.',
    },
    {
      targetBookId: 'ap',
      targetBookName: 'Apocalipse',
      targetChapter: 19,
      targetVerse: 9,
      relationType: 'Cumprimento Messiânico',
      previewText: 'Bem-aventurados aqueles que são chamados à ceia das bodas do Cordeiro.',
      note: 'As bodas terrenas apontam para as bodas eternas do Cordeiro com a Igreja.',
    },
  ],

  // João 3 (Nicodemos e o novo nascimento)
  'jo-3-16': [
    {
      targetBookId: 'rm',
      targetBookName: 'Romanos',
      targetChapter: 5,
      targetVerse: 8,
      relationType: 'Doutrina & Teologia',
      previewText: 'Deus prova o seu amor para conosco pelo fato de ter Cristo morrido por nós quando éramos ainda pecadores.',
      note: 'A manifestação suprema da graça incondicional e justificadora de Deus.',
    },
    {
      targetBookId: '1jo',
      targetBookName: '1 João',
      targetChapter: 4,
      targetVerse: 9,
      relationType: 'Passagem Paralela',
      previewText: 'Nisto se manifestou o amor de Deus em nós: em haver Deus enviado o seu Filho unigênito.',
      note: 'O amor ágape manifesto na missão sacrificial do Filho.',
    },
    {
      targetBookId: 'nm',
      targetBookName: 'Números',
      targetChapter: 21,
      targetVerse: 9,
      relationType: 'Citação do Antigo Testamento',
      previewText: 'Moisés fez uma serpente de bronze e a pôs sobre uma haste; e havendo alguém sido mordido, olhava e vivia.',
      note: 'Assim como Moisés levantou a serpente no deserto, assim o Filho do Homem foi levantado.',
    },
  ],

  // Gênesis 1
  'gn-1': [
    {
      targetBookId: 'sl',
      targetBookName: 'Salmos',
      targetChapter: 104,
      targetVerse: 24,
      relationType: 'Passagem Paralela',
      previewText: 'Quão numerosas são as tuas obras, ó Senhor! Todas com sabedoria as fizeste.',
      note: 'O hino à majestosa ordem e providência da criação cósmica.',
    },
    {
      targetBookId: 'hb',
      targetBookName: 'Hebreus',
      targetChapter: 11,
      targetVerse: 3,
      relationType: 'Doutrina & Teologia',
      previewText: 'Pela fé entendemos que o universo foi formado pela palavra de Deus.',
      note: 'A doutrina da criação ex-nihilo sustentada pelo poder da Palavra.',
    },
  ],

  // Gênesis 3 (A Queda do Homem e o Protoevangelho)
  'gn-3-15': [
    {
      targetBookId: 'rm',
      targetBookName: 'Romanos',
      targetChapter: 16,
      targetVerse: 20,
      relationType: 'Cumprimento Messiânico',
      previewText: 'E o Deus da paz, em breve, esmagará debaixo dos vossos pés a Satanás.',
      note: 'O cumprimento do Protoevangelho concedido à semente da mulher.',
    },
    {
      targetBookId: 'gl',
      targetBookName: 'Gálatas',
      targetChapter: 4,
      targetVerse: 4,
      relationType: 'Cumprimento Messiânico',
      previewText: 'Vindo a plenitude do tempo, Deus enviou seu Filho, nascido de mulher.',
      note: 'Cristo como a semente prometida que destrói as obras das trevas.',
    },
  ],

  // Salmo 23
  'sl-23': [
    {
      targetBookId: 'jo',
      targetBookName: 'João',
      targetChapter: 10,
      targetVerse: 11,
      relationType: 'Cumprimento Messiânico',
      previewText: 'Eu sou o bom pastor; o bom pastor dá a sua vida pelas ovelhas.',
      note: 'Jesus se apresenta como o cumprimento perfeito do Bom Pastor de Davi.',
    },
    {
      targetBookId: 'ez',
      targetBookName: 'Ezequiel',
      targetChapter: 34,
      targetVerse: 15,
      relationType: 'Aliança & Promessa',
      previewText: 'Eu mesmo apascentarei as minhas ovelhas e as farei repousar, diz o Senhor Deus.',
      note: 'A promessa de que o próprio Deus cuidaria do Seu rebanho.',
    },
    {
      targetBookId: '1pe',
      targetBookName: '1 Pedro',
      targetChapter: 5,
      targetVerse: 4,
      relationType: 'Doutrina & Teologia',
      previewText: 'E, quando o Supremo Pastor se manifestar, recebereis a imarcescível coroa da glória.',
      note: 'A esperança escatológica das ovelhas diante do Supremo Pastor.',
    },
  ],

  // Salmo 91
  'sl-91': [
    {
      targetBookId: 'mt',
      targetBookName: 'Mateus',
      targetChapter: 4,
      targetVerse: 6,
      relationType: 'Citação do Antigo Testamento',
      previewText: 'Aos seus anjos dará ordens a teu respeito para que te guardem em todos os teus caminhos.',
      note: 'Passagem citada pelo tentador no deserto e respondida com autoridade por Jesus.',
    },
    {
      targetBookId: 'lc',
      targetBookName: 'Lucas',
      targetChapter: 10,
      targetVerse: 19,
      relationType: 'Aliança & Promessa',
      previewText: 'Eis aí vos dei autoridade para pisar serpentes e escorpiões.',
      note: 'A autoridade e proteção concedida pelo Senhor aos Seus discípulos.',
    },
  ],

  // Isaías 53
  'is-53': [
    {
      targetBookId: '1pe',
      targetBookName: '1 Pedro',
      targetChapter: 2,
      targetVerse: 24,
      relationType: 'Cumprimento Messiânico',
      previewText: 'Carregando ele mesmo em seu corpo, sobre o madeiro, os nossos pecados.',
      note: 'Citação literal de Isaías 53:5 demonstrando a expiação substitutiva.',
    },
    {
      targetBookId: 'at',
      targetBookName: 'Atos',
      targetChapter: 8,
      targetVerse: 32,
      relationType: 'Contexto Histórico',
      previewText: 'O texto da Escritura que lia era este: Como ovelha foi levado ao matadouro.',
      note: 'Filipe evangeliza o eunuco etíope partindo precisamente de Isaías 53.',
    },
  ],

  // Mateus 5 (Sermão do Monte)
  'mt-5': [
    {
      targetBookId: 'lc',
      targetBookName: 'Lucas',
      targetChapter: 6,
      targetVerse: 20,
      relationType: 'Passagem Paralela',
      previewText: 'Bem-aventurados vós, os pobres de espírito, porque vosso é o reino dos céus.',
      note: 'O Sermão da Planície com as bem-aventuranças e a ética do Reino.',
    },
    {
      targetBookId: 'tg',
      targetBookName: 'Tiago',
      targetChapter: 2,
      targetVerse: 5,
      relationType: 'Doutrina & Teologia',
      previewText: 'Não escolheu Deus os que para o mundo são pobres, para serem ricos em fé?',
      note: 'Tiago ecoa as diretrizes do Sermão do Monte na vida prática da fé.',
    },
  ],

  // Romanos 8
  'rm-8': [
    {
      targetBookId: 'gl',
      targetBookName: 'Gálatas',
      targetChapter: 4,
      targetVerse: 6,
      relationType: 'Doutrina & Teologia',
      previewText: 'Enviou Deus aos nossos corações o Espírito de seu Filho, que clama: Aba, Pai!',
      note: 'A adoção filial e a certeza interior dada pelo Espírito Santo.',
    },
    {
      targetBookId: '1co',
      targetBookName: '1 Coríntios',
      targetChapter: 15,
      targetVerse: 57,
      relationType: 'Aliança & Promessa',
      previewText: 'Graças a Deus, que nos dá a vitória por intermédio de nosso Senhor Jesus Cristo.',
      note: 'Mais do que vencedores por meio daquele que nos amou.',
    },
  ],
};

/**
 * Retorna as referências cruzadas para um versículo ou capítulo específico.
 * Se não houver referências específicas cadastradas, gera conexões temáticas coerentes.
 */
export function getCrossReferences(
  bookId: string,
  chapter: number,
  verseNumber?: number
): CrossReference[] {
  if (verseNumber) {
    const verseKey = `${bookId}-${chapter}-${verseNumber}`;
    if (CROSS_REFERENCES_MAP[verseKey]?.length) {
      return CROSS_REFERENCES_MAP[verseKey];
    }
  }

  const chapterKey = `${bookId}-${chapter}`;
  if (CROSS_REFERENCES_MAP[chapterKey]?.length) {
    return CROSS_REFERENCES_MAP[chapterKey];
  }

  // Conexões temáticas contextuais padrão para estudo aprofundado
  const defaults: Record<string, CrossReference[]> = {
    jo: [
      {
        targetBookId: '1jo',
        targetBookName: '1 João',
        targetChapter: 1,
        targetVerse: 1,
        relationType: 'Passagem Paralela',
        previewText: 'Aquele que era desde o princípio, o Verbo da vida.',
        note: 'Epístola do apóstolo João sobre a comunhão com o Filho de Deus.',
      },
      {
        targetBookId: 'is',
        targetBookName: 'Isaías',
        targetChapter: 40,
        targetVerse: 3,
        relationType: 'Profecia',
        previewText: 'Voz do que clama no deserto: Preparai o caminho do Senhor.',
        note: 'Profecia cumprida pelo ministério de João Batista nos Evangelhos.',
      },
    ],
    sl: [
      {
        targetBookId: 'hb',
        targetBookName: 'Hebreus',
        targetChapter: 1,
        targetVerse: 8,
        relationType: 'Cumprimento Messiânico',
        previewText: 'O teu trono, ó Deus, é para todo o sempre.',
        note: 'Hebreus cita os Salmos para demonstrar a divindade superior de Cristo.',
      },
      {
        targetBookId: 'ef',
        targetBookName: 'Efésios',
        targetChapter: 5,
        targetVerse: 19,
        relationType: 'Doutrina & Teologia',
        previewText: 'Falando entre vós com salmos, hinos e cânticos espirituais.',
        note: 'Os Salmos como expressão de louvor e adoração contínua da igreja.',
      },
    ],
    rm: [
      {
        targetBookId: 'gl',
        targetBookName: 'Gálatas',
        targetChapter: 3,
        targetVerse: 11,
        relationType: 'Doutrina & Teologia',
        previewText: 'O justo viverá pela fé.',
        note: 'A justificação unicamente pela fé sem as obras da lei.',
      },
      {
        targetBookId: 'hc',
        targetBookName: 'Habacuque',
        targetChapter: 2,
        targetVerse: 4,
        relationType: 'Citação do Antigo Testamento',
        previewText: 'Eis o soberbo! A sua alma não é reta nele; mas o justo viverá pela sua fé.',
        note: 'Fundamento veterotestamentário da doutrina da justificação apostólica.',
      },
    ],
  };

  return defaults[bookId] || [
    {
      targetBookId: 'sl',
      targetBookName: 'Salmos',
      targetChapter: 119,
      targetVerse: 105,
      relationType: 'Doutrina & Teologia',
      previewText: 'Lâmpada para os meus pés é a tua palavra e luz para o meu caminho.',
      note: 'A autoridade iluminadora de toda a Escritura Sagrada.',
    },
    {
      targetBookId: '2tm',
      targetBookName: '2 Timóteo',
      targetChapter: 3,
      targetVerse: 16,
      relationType: 'Doutrina & Teologia',
      previewText: 'Toda a Escritura é divinamente inspirada e proveitosa para o ensino.',
      note: 'A unidade e inspiração divina de Gênesis ao Apocalipse.',
    },
  ];
}
