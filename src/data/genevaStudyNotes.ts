import { getBookById } from './books';
import { getChapterHighlight } from './chapterHighlights';

export interface GenevaVerseNote {
  verse: number;
  verseRange: string;
  theme: string;
  commentary: string;
}

export interface GenevaChapterCommentary {
  bookId: string;
  chapter: number;
  argument: string;
  theologicalFocus: string;
  verseNotes: GenevaVerseNote[];
  isCurated?: boolean;
}

const GENEVA_CURATED_CHAPTERS: Record<string, Omit<GenevaChapterCommentary, 'isCurated'>> = {
  'gn-1': {
    bookId: 'gn',
    chapter: 1,
    theologicalFocus: 'Soberania Criadora · Criação Ex Nihilo · Imago Dei',
    argument:
      'Moisés estabelece aqui o fundamento de toda a teologia bíblica: o Deus único, eterno e trino cria o universo do nada pela sua Palavra eficaz, ordena o cosmos com perfeição e coroa a criação formando o ser humano à sua própria imagem para exercer mordomia fiel.',
    verseNotes: [
      {
        verse: 1,
        verseRange: '1:1',
        theme: 'No princípio, Deus',
        commentary:
          'A Escritura rejeita tanto o ateísmo quanto o panteísmo e o dualismo eterno da matéria. Deus existe antes do tempo e do espaço; "criar" (heb. bara) atribui exclusivamente ao Soberano o poder de trazer à existência aquilo que não existia.',
      },
      {
        verse: 2,
        verseRange: '1:2',
        theme: 'A atuação do Espírito',
        commentary:
          'O Espírito de Deus (Ruach Elohim) pairava sobre as águas como agente ativo de ordem e vida, antecipando o padrão trinitário da criação (Pai planeja, Filho é o Verbo criador — Jo 1:3 — e o Espírito vivifica).',
      },
      {
        verse: 26,
        verseRange: '1:26-27',
        theme: 'A Imagem de Deus (Imago Dei)',
        commentary:
          'O plural deliberativo ("Façamos") reflete o conselho eterno na Trindade. Ser feito à imagem de Deus envolve retidão moral original, racionalidade, comunhão espiritual e domínio responsável sobre a criação — imagem que a Queda maculou, mas que Cristo restaura (Cl 3:10; Ef 4:24).',
      },
      {
        verse: 31,
        verseRange: '1:31',
        theme: 'Bondade original da criação',
        commentary:
          'Toda a obra criada saiu das mãos de Deus "muito boa", isenta de pecado, dor ou morte. O mal moral não pertence à essência da criação, mas entrou posteriormente pela desobediência livre da criatura.',
      },
    ],
  },
  'gn-2': {
    bookId: 'gn',
    chapter: 2,
    theologicalFocus: 'Pacto das Obras · Sábado · Instituição do Matrimônio',
    argument:
      'O capítulo aprofunda o sexto dia da criação, detalhando a formação do homem, o descanso sabático do Criador, o Pacto das Obras no Éden e a instituição divina do casamento monogâmico.',
    verseNotes: [
      {
        verse: 3,
        verseRange: '2:2-3',
        theme: 'O Sábado como ordenança da criação',
        commentary:
          'Deus não descansou por fadiga, mas para estabelecer um ritmo perpétuo de trabalho e adoração santa para a humanidade, apontando tipologicamente para o descanso eterno em Cristo (Hb 4:9-10).',
      },
      {
        verse: 17,
        verseRange: '2:16-17',
        theme: 'A prova da obediência pactual',
        commentary:
          'Na teologia reformada de Genebra, a árvore do conhecimento do bem e do mal sela o Pacto das Obras: a vida eterna é prometida mediante obediência perfeita e filial; a transgressão acarreta morte espiritual e física imediata.',
      },
      {
        verse: 24,
        verseRange: '2:24',
        theme: 'Aliança matrimonial',
        commentary:
          'O casamento é instituição criacional anterior à Queda, fundada na união exclusiva entre um homem e uma mulher como "uma só carne", que o apóstolo Paulo apresenta como retrato da união entre Cristo e a Igreja (Ef 5:31-32).',
      },
    ],
  },
  'gn-3': {
    bookId: 'gn',
    chapter: 3,
    theologicalFocus: 'A Queda · Depravação Original · Protoevangelho (Gn 3:15)',
    argument:
      'Narra a entrada histórica do pecado no mundo pela sedução da serpente e pela desobediência de Adão como cabeça federal da humanidade, seguida da sentença justa de Deus e da primeira promessa do Redentor.',
    verseNotes: [
      {
        verse: 6,
        verseRange: '3:6-7',
        theme: 'A raiz da incredulidade',
        commentary:
          'Todo pecado nasce da dúvida lançada contra a bondade e a veracidade da Palavra de Deus ("É assim que Deus disse?"). Ao buscar autonomia moral longe do Criador, o casal colheu vergonha, culpa e alienação.',
      },
      {
        verse: 15,
        verseRange: '3:15',
        theme: 'O Protoevangelho',
        commentary:
          'Este é o primeiro anúncio do Evangelho nas Escrituras. Enquanto a humanidade merecia condenação imediata, Deus soberanamente promete o Descendente da mulher — Jesus Cristo — que seria ferido na cruz ("lhe ferirás o calcanhar"), mas esmagaria definitivamente o poder de Satanás e do pecado.',
      },
      {
        verse: 21,
        verseRange: '3:21',
        theme: 'Justiça imputada em tipo',
        commentary:
          'As vestes de folhas costuradas pelo esforço humano eram insuficientes diante da santidade divina. O próprio Senhor providenciou túnicas de peles, exigindo a morte de um substituto inocente — figura do sacrifício expiatório de Cristo.',
      },
    ],
  },
  'gn-12': {
    bookId: 'gn',
    chapter: 12,
    theologicalFocus: 'Aliança Abraâmica · Chamado Eficaz pela Graça',
    argument:
      'Após a dispersão de Babel, Deus inicia o desdobramento particular da redenção ao chamar soberanamente Abrão dentre os idólatras de Ur para formar um povo pactual por meio do qual todas as nações seriam abençoadas.',
    verseNotes: [
      {
        verse: 1,
        verseRange: '12:1-3',
        theme: 'A iniciativa soberana da graça',
        commentary:
          'Abrão não buscou a Deus por mérito próprio (Js 24:2); o Senhor o chamou com promessas incondicionais ("Eu farei", "Eu te abençoarei"). A bênção prometida a todas as famílias da terra cumpre-se plenamente em Cristo, a semente de Abraão (Gl 3:8, 16).',
      },
    ],
  },
  'gn-15': {
    bookId: 'gn',
    chapter: 15,
    theologicalFocus: 'Justificação pela Fé · Selo Unilateral do Pacto',
    argument:
      'Deus confirma a Abrão sua aliança de graça e estabelece o princípio bíblico basilar de que a justiça diante de Deus é recebida unicamente pela fé, e ratificada pelo juramento unilateral do próprio Senhor.',
    verseNotes: [
      {
        verse: 6,
        verseRange: '15:6',
        theme: 'Creu no Senhor e isso lhe foi imputado por justiça',
        commentary:
          'Texto-chave citado em Romanos 4:3 e Gálatas 3:6. A fé não é uma obra meritória que compra o favor divino, mas a mão vazia que se apoia fielmente na promessa de Deus e recebe a justiça imputada.',
      },
      {
        verse: 17,
        verseRange: '15:17-18',
        theme: 'Aliança unilateral da graça',
        commentary:
          'Nos tratados antigos, ambas as partes passavam entre os animais divididos assumindo a maldição caso quebrassem o voto. Aqui apenas Deus (representado pelo fogareiro e tocha de fogo) passa enquanto Abrão dorme, assumindo sobre Si mesmo a garantia do pacto.',
      },
    ],
  },
  'gn-22': {
    bookId: 'gn',
    chapter: 22,
    theologicalFocus: 'Provação da Fé · O Substituto Providenciado (Yahweh Yireh)',
    argument:
      'A fé madura de Abraão é provada no Monte Moriá ao entregar seu único filho Isaque, revelando em sombra vívida o sacrifício substitutivo de Deus Pai entregando Seu Filho Unigênito no Calvário.',
    verseNotes: [
      {
        verse: 8,
        verseRange: '22:8',
        theme: 'Deus proverá para si o cordeiro',
        commentary:
          'A resposta profética de Abraão antecipa toda a teologia da expiação vicária. No monte do Senhor, o carneiro morre no lugar de Isaque, prefigurando o Cordeiro de Deus que tira o pecado do mundo (Jo 1:29; Rm 8:32).',
      },
    ],
  },
  'gn-50': {
    bookId: 'gn',
    chapter: 50,
    theologicalFocus: 'Providência Concorrente · Perdão Pactual',
    argument:
      'Encerra o livro do Gênesis mostrando a fidelidade de José às promessas divinas e ensinando a doutrina clássica da providência: Deus dirige soberanamente até os atos pecaminosos dos homens para cumprir Seus santos propósitos.',
    verseNotes: [
      {
        verse: 20,
        verseRange: '50:20',
        theme: 'A doutrina da providência',
        commentary:
          'Os irmãos de José agiram com malícia real e foram moralmente responsáveis; contudo, no mesmo acontecimento, Deus decretou o livramento de muitas vidas e a preservação da linhagem messiânica — o mesmo padrão visto na cruz de Cristo (At 2:23).',
      },
    ],
  },
  'ex-3': {
    bookId: 'ex',
    chapter: 3,
    theologicalFocus: 'Auto-revelação Divina · Aseidade de Deus (EU SOU)',
    argument:
      'Moisés encontra o Senhor na sarça ardente em Horebe, recebendo o comissionamento para libertar Israel e a revelação do Nome pactual de Deus, Yahweh.',
    verseNotes: [
      {
        verse: 14,
        verseRange: '3:14',
        theme: 'EU SOU O QUE SOU',
        commentary:
          'O Nome sagrado revela a aseidade e imutabilidade de Deus: Ele existe por Si mesmo, não depende de nenhuma criatura, e é eternamente fiel para cumprir Sua aliança com Abraão, Isaque e Jacó. Jesus reivindica diretamente esse título divino em João 8:58.',
      },
    ],
  },
  'ex-12': {
    bookId: 'ex',
    chapter: 12,
    theologicalFocus: 'A Páscoa · Redenção pelo Sangue do Cordeiro',
    argument:
      'Institui a Páscoa e a Festa dos Pães Asmos na noite do juízo sobre o Egito, ensinando que a libertação do povo de Deus repousa no sangue do cordeiro imaculado aplicado pela fé.',
    verseNotes: [
      {
        verse: 13,
        verseRange: '12:13',
        theme: 'Vendo eu o sangue, passarei por cima de vós',
        commentary:
          'O juízo divino passava sobre cada lar igualmente culpado, poupando somente aqueles abrigados sob o sangue aspergido nos umbrais. Paulo aplica diretamente essa figura à obra de Cristo: "Pois também Cristo, nossa Páscoa, foi imolado" (1Co 5:7).',
      },
    ],
  },
  'ex-20': {
    bookId: 'ex',
    chapter: 20,
    theologicalFocus: 'O Decálogo · A Lei Moral como Regra de Gratidão',
    argument:
      'Após redimir Israel do Egito pela graça, Deus entrega no Sinai os Dez Mandamentos como expressão permanente do Seu caráter santo e guia de obediência para o povo redimido.',
    verseNotes: [
      {
        verse: 2,
        verseRange: '20:2-3',
        theme: 'Graça precede a Lei',
        commentary:
          'Observe a ordem teológica reformada: "Eu sou o Senhor teu Deus, que te tirei da terra do Egito". Israel não recebe a Lei para conquistar a liberdade, mas porque já foi liberto pela graça. A obediência é fruto de gratidão filial, nunca barganha meritória.',
      },
    ],
  },
  'jo-1': {
    bookId: 'jo',
    chapter: 1,
    theologicalFocus: 'Eternidade do Verbo · Encarnação · Plena Divindade de Cristo',
    argument:
      'O prólogo joanino apresenta Jesus Cristo como o Logos eterno que era com Deus e era Deus, Criador de tudo, Luz do mundo e o Unigênito do Pai encarnado para conceder graça, verdade e filiação aos que creem.',
    verseNotes: [
      {
        verse: 1,
        verseRange: '1:1',
        theme: 'Três afirmações sobre o Verbo',
        commentary:
          'João afirma simultaneamente a eternidade ("No princípio já era"), a distinção pessoal dentro da Trindade ("estava com Deus") e a consubstancialidade divina ("e o Verbo era Deus"). Nenhuma heresia subordinacionista sobrevive a este versículo.',
      },
      {
        verse: 12,
        verseRange: '1:12-13',
        theme: 'Regeneração soberana precede a fé salvadora',
        commentary:
          'O direito de ser feito filho de Deus é recebido pela fé, mas o versículo 13 explica a origem desse novo nascimento: "os quais não nasceram do sangue, nem da vontade da carne... mas de Deus".',
      },
      {
        verse: 14,
        verseRange: '1:14',
        theme: 'O Verbo se fez carne',
        commentary:
          'Sem perder sua natureza divina, o Filho assumiu natureza humana verdadeira (exceto o pecado) e "armou tabernáculo" entre nós, revelando de forma suprema a glória graciosa de Deus.',
      },
    ],
  },
  'jo-3': {
    bookId: 'jo',
    chapter: 3,
    theologicalFocus: 'Regeneração pelo Espírito · Amor Salvífico de Deus',
    argument:
      'Em diálogo com Nicodemos, Cristo ensina a necessidade absoluta do novo nascimento operado soberanamente pelo Espírito Santo e revela o plano redentor do Pai na cruz do Filho.',
    verseNotes: [
      {
        verse: 3,
        verseRange: '3:3-8',
        theme: 'Necessidade do novo nascimento',
        commentary:
          'O pecado corrompeu de tal forma o coração natural que educação religiosa ou moralismo não bastam; é necessária uma recriação sobrenatural do alto pelo Espírito Santo, soberano como o vento que sopra onde quer.',
      },
      {
        verse: 16,
        verseRange: '3:16',
        theme: 'A amplitude e o propósito do amor divino',
        commentary:
          'A salvação tem sua fonte no amor gratuito do Pai e seu meio na fé no Filho unigênito levantado na cruz (v. 14). "Todo o que nele crê" sublinha o convite universal do Evangelho para todo pecador que se volta a Cristo.',
      },
    ],
  },
  'jo-10': {
    bookId: 'jo',
    chapter: 10,
    theologicalFocus: 'O Bom Pastor · Expiação Eficaz · Perseverança dos Santos',
    argument:
      'Jesus contrasta os mercenários espirituais com Sua própria obra como o Bom Pastor que conhece Suas ovelhas pelo nome, entrega voluntariamente a vida por elas e garante que jamais perecerão.',
    verseNotes: [
      {
        verse: 27,
        verseRange: '10:27-29',
        theme: 'Segurança eterna dos eleitos',
        commentary:
          'A preservação final do crente não depende da fragilidade humana, mas da dupla guarda soberana: as mãos do Filho e as mãos do Pai Todo-Poderoso. Ninguém pode arrebatar uma ovelha comprada pelo sangue de Cristo.',
      },
    ],
  },
  'jo-17': {
    bookId: 'jo',
    chapter: 17,
    theologicalFocus: 'Oração Sacerdotal · Santificação pela Verdade · Unidade da Igreja',
    argument:
      'Na véspera da cruz, o Sumo Sacerdote eterno intercede diante do Pai pela glorificação mútua da Trindade, pela proteção e santificação dos discípulos e pela unidade espiritual de todos os que crerem.',
    verseNotes: [
      {
        verse: 17,
        verseRange: '17:17',
        theme: 'Santificados na Palavra',
        commentary:
          'A santificação cristã não ocorre por misticismo vazio nem por tradições meramente humanas, mas pelo instrumento da Escritura inspirada — "a tua palavra é a verdade" — aplicada ao coração pelo Espírito.',
      },
    ],
  },
  'sl-1': {
    bookId: 'sl',
    chapter: 1,
    theologicalFocus: 'Os Dois Caminhos · Bem-aventurança na Lei do Senhor',
    argument:
      'Portal de todo o Saltério: contrapõe a solidez fecunda do justo que medita dia e noite na instrução divina à fragilidade passageira do ímpio diante do juízo vindouro.',
    verseNotes: [
      {
        verse: 2,
        verseRange: '1:2-3',
        theme: 'Meditação contínua na Escritura',
        commentary:
          'Na tradição bíblica, "meditar" significa murmurar e ruminar a Palavra de Deus com deleite constante, extraindo dela seiva espiritual permanente mesmo em estações secas.',
      },
    ],
  },
  'sl-23': {
    bookId: 'sl',
    chapter: 23,
    theologicalFocus: 'Providência Pessoal · O Senhor como Pastor e Anfitrião',
    argument:
      'Davi celebra o cuidado íntimo, orientador e protetor do Senhor ao longo de toda a peregrinação terrestre, culminando na certeza da habitação eterna na Casa de Deus.',
    verseNotes: [
      {
        verse: 1,
        verseRange: '23:1',
        theme: 'Contentamento na suficiência divina',
        commentary:
          'Porque o próprio Senhor Yahweh assume o encargo pastoral do seu povo, nenhuma necessidade verdadeira — espiritual ou temporal dentro da vontade divina — ficará desamparada.',
      },
      {
        verse: 4,
        verseRange: '23:4',
        theme: 'Coragem no vale escuro',
        commentary:
          'A ausência de temor não nasce da negação do perigo, mas da presença real do Pastor ("porque tu estás comigo"), cuja vara afugenta o inimigo e cujo cajado ampara o vacilante.',
      },
    ],
  },
  'sl-51': {
    bookId: 'sl',
    chapter: 51,
    theologicalFocus: 'Arrependimento Verdadeiro · Culpa Original · Coração Novo',
    argument:
      'Após o confronto de Natã, Davi derrama uma confissão modelar que reconhece o pecado primariamente como ofensa contra Deus, admite a corrupção nativa do coração e suplica purificação graciosa.',
    verseNotes: [
      {
        verse: 5,
        verseRange: '51:5',
        theme: 'Pecado original',
        commentary:
          'Davi não culpa suas circunstâncias nem sua mãe; confessa que a pecaminosidade humana não é apenas resultado de maus exemplos, mas uma condição herdada desde a concepção (Rm 5:12).',
      },
      {
        verse: 10,
        verseRange: '51:10',
        theme: 'Cria em mim um coração puro',
        commentary:
          'O verbo usado é novamente bara ("criar" do nada), mostrando que a renovação moral genuína exige obra criadora e misericordiosa do próprio Deus.',
      },
    ],
  },
  'is-53': {
    bookId: 'is',
    chapter: 53,
    theologicalFocus: 'O Servo Sofredor · Expiação Penal Substitutiva',
    argument:
      'A profecia mais clara do Antigo Testamento acerca da paixão vicária do Messias: rejeitado pelos homens, o Servo justo carrega as transgressões do Seu povo e é justificado por Deus em gloriosa ressurreição.',
    verseNotes: [
      {
        verse: 5,
        verseRange: '53:5-6',
        theme: 'Substituição vicária',
        commentary:
          'Cada palavra enfatiza a troca salvadora: Ele foi traspassado pelas *nossas* transgressões; o Senhor fez cair sobre Ele a iniquidade de *todos nós*. A paz com Deus tem preço pago integralmente pelo Salvador.',
      },
      {
        verse: 10,
        verseRange: '53:10-11',
        theme: 'Satisfação da justiça divina',
        commentary:
          'A morte do Servo não foi acidente político, mas decreto redentor do Pai ("ao Senhor agradou moê-lo") para justificar a muitos ao levar sobre Si a culpa deles.',
      },
    ],
  },
  'rm-1': {
    bookId: 'rm',
    chapter: 1,
    theologicalFocus: 'Justiça de Deus · Sola Fide · Revelação Geral e Queda Humana',
    argument:
      'Paulo enuncia o tema da epístola — o Evangelho como poder de Deus para salvação pela fé — e demonstra que toda a humanidade gentílica suprimiu a verdade evidente de Deus na criação, tornando-se indesculpável.',
    verseNotes: [
      {
        verse: 17,
        verseRange: '1:16-17',
        theme: 'O justo viverá pela fé',
        commentary:
          'Versículo que inflamou a Reforma Protestante. A "justiça de Deus" não é aqui o atributo punitivo que aterra o pecador, mas a retidão perfeita que Deus concede gratuitamente ao crente por meio de Cristo.',
      },
      {
        verse: 20,
        verseRange: '1:19-21',
        theme: 'Revelação geral sem desculpa',
        commentary:
          'A criação testifica claramente o eterno poder e a divindade do Criador, suficiente para condenar a ingratidão idólatra do homem, embora somente a Escritura revele a graça salvadora em Cristo.',
      },
    ],
  },
  'rm-3': {
    bookId: 'rm',
    chapter: 3,
    theologicalFocus: 'Culpa Universal · Propiciatório em Cristo · Sola Gratia',
    argument:
      'Conclui a acusação universal contra judeus e gentios sob o pecado e proclama o coração da justificação: declarados justos gratuitamente pela graça mediante a redenção e propiciação em Cristo.',
    verseNotes: [
      {
        verse: 24,
        verseRange: '3:24-26',
        theme: 'Justo e justificador',
        commentary:
          'Na cruz, Deus não ignora o pecado por complacência; Ele satisfaz plenamente Sua santa justiça punindo o pecado no Substituto ("propiciação"), mantendo-se inteiramente justo enquanto justifica o pecador que tem fé em Jesus.',
      },
    ],
  },
  'rm-5': {
    bookId: 'rm',
    chapter: 5,
    theologicalFocus: 'Paz com Deus · Cabeças Federais: Adão e Cristo',
    argument:
      'Expõe os frutos seguros da justificação — paz, acesso à graça e esperança inabalável — e compara a representação federal de Adão (que trouxe condenação) com a de Cristo (que traz justiça e vida eterna).',
    verseNotes: [
      {
        verse: 1,
        verseRange: '5:1',
        theme: 'Paz objetiva com Deus',
        commentary:
          'Antes de um sentimento subjetivo, a paz com Deus é um tratado jurídico selado pelo sangue de Cristo, pondo fim definitivo ao estado de inimizade entre o Deus santo e o pecador justificado.',
      },
      {
        verse: 19,
        verseRange: '5:18-19',
        theme: 'Dupla imputação',
        commentary:
          'Assim como a desobediência de um só homem constituiu pecadores a todos os representados por Adão, a obediência ativa e passiva de Cristo constitui justos todos os unidos a Ele pela fé.',
      },
    ],
  },
  'rm-8': {
    bookId: 'rm',
    chapter: 8,
    theologicalFocus: 'Vida no Espírito · Adoção · Eleição e Glorificação Inseparável',
    argument:
      'O grande cume de Romanos: da certeza de nenhuma condenação para os que estão em Cristo até a vitória final contra toda adversidade, sustentada pela cadeia áurea da graça e pelo amor invencível de Deus.',
    verseNotes: [
      {
        verse: 1,
        verseRange: '8:1',
        theme: 'Nenhuma condenação',
        commentary:
          'O crente ainda luta contra o pecado remanescente (cap. 7), mas sua posição legal diante do Juiz supremo é irreversivelmente livre de sentença condenatória por estar unido a Cristo.',
      },
      {
        verse: 29,
        verseRange: '8:28-30',
        theme: 'A cadeia áurea da salvação',
        commentary:
          'Do conhecimento amoroso prévio e da predestinação à conformidade com o Filho, passando pelo chamado eficaz e justificação, até a glorificação final — nenhum elo dessa cadeia soberana se rompe.',
      },
    ],
  },
  'rm-9': {
    bookId: 'rm',
    chapter: 9,
    theologicalFocus: 'Eleição Incondicional · Soberania da Misericórdia Divina',
    argument:
      'Diante da incredulidade de grande parte de Israel, Paulo defende a fidelidade da Palavra de Deus mostrando que a promessa pertence ao verdadeiro Israel espiritual segundo o propósito soberano da eleição.',
    verseNotes: [
      {
        verse: 16,
        verseRange: '9:15-16',
        theme: 'Não depende de quem quer ou corre',
        commentary:
          'A salvação não repousa na iniciativa autônoma da vontade humana nem no esforço religioso, mas unicamente na livre misericórdia de Deus, humilhando toda vanglória humana.',
      },
    ],
  },
  'ef-1': {
    bookId: 'ef',
    chapter: 1,
    theologicalFocus: 'Bênçãos Trinitárias · Eleição em Cristo · Herança Garantida',
    argument:
      'Uma grandiosa doxologia trinitária celebra o plano eterno da redenção: eleitos no Pai antes da fundação do mundo, redimidos no sangue do Filho e selados pelo Espírito Santo para o louvor da Sua glória.',
    verseNotes: [
      {
        verse: 4,
        verseRange: '1:4-5',
        theme: 'Eleitos antes da fundação do mundo',
        commentary:
          'A eleição não se baseia em mérito previsto no homem, mas visa justamente produzir santidade ("para sermos santos e irrepreensíveis") em amor, em Cristo Jesus.',
      },
      {
        verse: 13,
        verseRange: '1:13-14',
        theme: 'O selo e penhor do Espírito',
        commentary:
          'O Espírito Santo funciona como marca de propriedade divina e garantia antecipada ("arras") de que a herança celestial será entregue integralmente no Dia da redenção.',
      },
    ],
  },
  'ef-2': {
    bookId: 'ef',
    chapter: 2,
    theologicalFocus: 'Morte Espiritual · Sola Gratia · Reconciliação da Igreja',
    argument:
      'Contrasta a condição desesperadora da humanidade morta em pecados com a ressurreição espiritual operada pela rica misericórdia de Deus, unindo judeus e gentios em um só corpo e templo santo.',
    verseNotes: [
      {
        verse: 8,
        verseRange: '2:8-10',
        theme: 'Salvação pela graça mediante a fé',
        commentary:
          'Até mesmo a fé salvadora é dom operado por Deus, excluindo toda glória pessoal. Contudo, a graça salvadora nunca é estéril: o crente é recriado em Cristo para andar nas boas obras preparadas por Deus.',
      },
    ],
  },
  'fp-2': {
    bookId: 'fp',
    chapter: 2,
    theologicalFocus: 'Humilhação e Exaltação de Cristo (Kenosis) · Santificação Cooperativa',
    argument:
      'Exorta os cristãos à humildade servil contemplando o hino cristológico da encarnação, morte de cruz e exaltação universal de Jesus Cristo como Senhor.',
    verseNotes: [
      {
        verse: 7,
        verseRange: '2:6-8',
        theme: 'O esvaziamento voluntário do Filho',
        commentary:
          'Ao "esvaziar-se a si mesmo", o Filho eterno não abdicou da sua natureza divina, mas ocultou sua glória majestosa ao assumir plenamente a forma de servo e obedecer até a morte infame de cruz.',
      },
      {
        verse: 12,
        verseRange: '2:12-13',
        theme: 'Soberania divina e responsabilidade cristã',
        commentary:
          'Paulo une sem contradição o dever humano ("desenvolvei a vossa salvação") e a causa eficaz divina ("porque Deus é quem efetua em vós tanto o querer como o realizar").',
      },
    ],
  },
  '2tm-3': {
    bookId: '2tm',
    chapter: 3,
    theologicalFocus: 'Sola Scriptura · Inspiração Plenária e Suficiência Bíblica',
    argument:
      'Adverte contra a apostasia dos últimos tempos e aponta o antídoto perpétuo para a igreja: permanecer firme nas Sagradas Escrituras, plenamente inspiradas por Deus e suficientes para equipar o crente.',
    verseNotes: [
      {
        verse: 16,
        verseRange: '3:16-17',
        theme: 'Theopneustos: Sopro de Deus',
        commentary:
          'A Escritura inteira é "expirada por Deus" (gr. theopneustos), gozando de autoridade infalível e suficiência prática para ensinar a verdade, refutar erros, corrigir a conduta e formar um povo maduro.',
      },
    ],
  },
  'hb-1': {
    bookId: 'hb',
    chapter: 1,
    theologicalFocus: 'Supremacia Final do Filho · Profeta, Sacerdote e Rei',
    argument:
      'Proclama a superioridade absoluta de Jesus Cristo sobre os profetas antigos e os anjos, como resplendor da glória do Pai, Criador, Sustentador do cosmos e Autor da purificação definitiva dos pecados.',
    verseNotes: [
      {
        verse: 3,
        verseRange: '1:3',
        theme: 'Expressa imagem do Ser divino',
        commentary:
          'O Filho é a revelação exata da essência de Deus; tendo consumado na cruz uma purificação definitiva pelos pecados (dispensando novos sacrifícios expiatórios), assentou-se em majestade vitoriosa.',
      },
    ],
  },
  'hb-11': {
    bookId: 'hb',
    chapter: 11,
    theologicalFocus: 'Natureza da Fé Perseverante · Unidade da Igreja em Todos os Tempos',
    argument:
      'Define a essência da fé que enxerga o Invisível e percorre a galeria dos santos do Antigo Testamento para mostrar que sempre houve um único caminho de justificação e esperança celestial.',
    verseNotes: [
      {
        verse: 1,
        verseRange: '11:1',
        theme: 'Fé como certeza das promessas',
        commentary:
          'A fé bíblica não é otimismo vago nem credulidade cega, mas firme confiança alicerçada na fidelidade inquebrável de quem fez a promessa.',
      },
    ],
  },
  'ap-21': {
    bookId: 'ap',
    chapter: 21,
    theologicalFocus: 'Novos Céus e Nova Terra · A Nova Jerusalém',
    argument:
      'Descreve a consumação gloriosa da redenção cósmica: o tabernáculo eterno de Deus entre os homens, a eliminação definitiva da morte e da dor e o esplendor santo da Noiva do Cordeiro.',
    verseNotes: [
      {
        verse: 3,
        verseRange: '21:3-5',
        theme: 'Emanuel consumado',
        commentary:
          'A promessa pactual recorrente em toda a Bíblia ("Eu serei o vosso Deus, e vós sereis o meu povo") alcança seu cumprimento perfeito quando Cristo restaura todas as coisas para a comunhão face a face.',
      },
    ],
  },
};

function getTestamentAndGenreArgument(bookId: string, chapter: number): {
  theologicalFocus: string;
  argument: string;
  verseNoteTheme: string;
  verseNoteText: string;
} {
  const book = getBookById(bookId);
  const highlight = getChapterHighlight(bookId, chapter);
  const cat = book.category || '';
  const theme = book.theme || 'Fidelidade pactual de Deus e redenção em Cristo';

  if (cat.includes('Pentateuco')) {
    return {
      theologicalFocus: `Aliança & Lei Moral · ${book.name}`,
      argument: `${book.name} ${chapter}${highlight ? ` (${highlight})` : ''} integra a revelação fundacional dada por meio de Moisés, manifestando a santidade do Senhor, Sua soberania sobre a história da redenção e os termos da Sua aliança com o povo escolhido.`,
      verseNoteTheme: 'Perspectiva da Aliança (Genebra)',
      verseNoteText: `Na exegese reformada clássica, este trecho de ${book.name} revela o caráter santo e fiel do Deus do pacto (${theme}), cujas ordenanças e promessas preparam o caminho para a obra mediadora de Jesus Cristo.`,
    };
  }

  if (cat.includes('Históricos')) {
    return {
      theologicalFocus: `Providência na História · ${book.name}`,
      argument: `Em ${book.name} ${chapter}${highlight ? ` — "${highlight}"` : ''}, o relato histórico sagrado demonstra que Deus governa soberanamente nações, reis e circunstâncias ordinárias para preservar Seu povo e cumprir a promessa messiânica.`,
      verseNoteTheme: 'Soberania & Fidelidade Pactual',
      verseNoteText: `Os livros históricos não oferecem apenas exemplos morais, mas exibem o juízo justo sobre a infidelidade e a graça preservadora de Deus conduzindo a história em direção ao Reino do Filho de Davi.`,
    };
  }

  if (cat.includes('Poéticos')) {
    return {
      theologicalFocus: `Piedade Bíblica & Sabedoria · ${book.name}`,
      argument: `${book.name} ${chapter}${highlight ? ` (${highlight})` : ''} instrui o coração do povo de Deus no temor do Senhor, unindo sã doutrina e devoção fervorosa diante das alegrias, provas e mistérios da vida sob a providência.`,
      verseNoteTheme: 'Temor do Senhor e Devoção',
      verseNoteText: `Como observava a tradição de Genebra, a verdadeira sabedoria principia na reverência diante da Palavra revelada e encontra sua plenitude em Cristo, em quem estão ocultos todos os tesouros da sabedoria.`,
    };
  }

  if (cat.includes('Profetas')) {
    return {
      theologicalFocus: `Juízo Pactual & Esperança Messiânica · ${book.name}`,
      argument: `${book.name} ${chapter}${highlight ? ` (${highlight})` : ''} traz a palavra profética em defesa da aliança: denuncia a idolatria e a injustiça, chama ao arrependimento genuíno e aponta para a restauração definitiva no Messias prometido.`,
      verseNoteTheme: 'Promessa e Arrependimento',
      verseNoteText: `Os profetas falam como embaixadores da aliança do Sinai; mesmo quando anunciam disciplina severa, Deus preserva um remanescente segundo a eleição da graça para glória do Seu Nome.`,
    };
  }

  if (cat.includes('Evangelhos')) {
    return {
      theologicalFocus: `Pessoa e Obra de Cristo · ${book.name}`,
      argument: `${book.name} ${chapter}${highlight ? ` (${highlight})` : ''} retrata o ministério soberano do Senhor Jesus Cristo, cumprindo as Escrituras antigas por meio do Seu ensino autoritativo, sinais do Reino e caminhada redentora rumo à cruz e ressurreição.`,
      verseNoteTheme: 'O Reino e o Messias',
      verseNoteText: `Cada palavra e milagre de Cristo neste capítulo manifesta Sua glória divina e graça salvadora, convidando os ouvintes ao arrependimento, à fé exclusiva nEle e ao discipulado fiel.`,
    };
  }

  if (bookId === 'at') {
    return {
      theologicalFocus: `Expansão Soberana do Evangelho · Atos`,
      argument: `Atos ${chapter}${highlight ? ` (${highlight})` : ''} registra a obra contínua do Cristo exaltado edificando Sua Igreja pelo poder do Espírito Santo e pela pregação fiel da Palavra de Jerusalém até os confins da terra.`,
      verseNoteTheme: 'Palavra e Missão Apostólica',
      verseNoteText: `Na visão de Genebra, o crescimento da igreja primitiva decorre diretamente da soberania do Senhor ressurreto operando através dos meios ordinários de graça: pregação bíblica, oração e comunhão fraterna.`,
    };
  }

  if (bookId === 'ap') {
    return {
      theologicalFocus: `Soberania Escatológica do Cordeiro · Apocalipse`,
      argument: `Apocalipse ${chapter}${highlight ? ` (${highlight})` : ''} revela em linguagem simbólica ancorada no Antigo Testamento que o Cordeiro imolado governa a história humana para consolar a Igreja sofredora e consumar o triunfo eterno de Deus.`,
      verseNoteTheme: 'Consolo da Igreja Militante',
      verseNoteText: `Embora as hostes do mal aflijam os santos no tempo presente, o trono celestial permanece inabalável e garante a vitória final de todos os que guardam o testemunho de Jesus.`,
    };
  }

  // Epístolas
  return {
    theologicalFocus: `Doutrina Apostólica & Santificação · ${book.name}`,
    argument: `${book.name} ${chapter}${highlight ? ` (${highlight})` : ''} fundamenta a vida cristã prática na sólida doutrina da graça, instruindo a Igreja a perseverar na verdade do Evangelho, na santidade pessoal e no amor fraternal.`,
    verseNoteTheme: 'Indicativo da Graça e Imperativo Ético',
    verseNoteText: `Como padrão nas epístolas apostólicas, a obediência ordenada ao crente brota daquilo que Deus já realizou objetivamente em Cristo pelo poder regenerador do Espírito Santo.`,
  };
}

export function getGenevaChapterCommentary(
  bookId: string,
  chapter: number
): GenevaChapterCommentary {
  const key = `${bookId.toLowerCase()}-${chapter}`;
  const curated = GENEVA_CURATED_CHAPTERS[key];
  if (curated) {
    return {
      ...curated,
      isCurated: true,
    };
  }

  const synth = getTestamentAndGenreArgument(bookId, chapter);
  const book = getBookById(bookId);
  const highlight = getChapterHighlight(bookId, chapter);

  return {
    bookId: book.id,
    chapter,
    theologicalFocus: synth.theologicalFocus,
    argument: synth.argument,
    isCurated: false,
    verseNotes: [
      {
        verse: 1,
        verseRange: `${chapter}:1`,
        theme: synth.verseNoteTheme,
        commentary: synth.verseNoteText,
      },
      ...(highlight
        ? [
            {
              verse: 3,
              verseRange: `${book.abbrev} ${chapter}`,
              theme: `Síntese Exegética — ${highlight}`,
              commentary: `Ao percorrer ${book.name} ${chapter}, note como o texto sagrado sustenta a unidade da revelação bíblica: o mesmo Deus que cria e promete no Antigo Testamento revela plenamente Sua misericórdia e justiça em Jesus Cristo.`,
            },
          ]
        : []),
    ],
  };
}

export function getGenevaVerseNote(
  bookId: string,
  chapter: number,
  verseNumber: number
): GenevaVerseNote | null {
  const chapterData = getGenevaChapterCommentary(bookId, chapter);
  const exact = chapterData.verseNotes.find((n) => n.verse === verseNumber);
  if (exact) return exact;

  // Check if a verseRange spans this verse (e.g. "1:26-27" or "8:28-30")
  for (const n of chapterData.verseNotes) {
    const colonParts = n.verseRange.split(':');
    const rangePart = colonParts.length > 1 ? colonParts[1] : colonParts[0];
    if (rangePart.includes('-')) {
      const [startStr, endStr] = rangePart.split('-');
      const start = Number(startStr);
      const end = Number(endStr);
      if (!Number.isNaN(start) && !Number.isNaN(end) && verseNumber >= start && verseNumber <= end) {
        return n;
      }
    }
  }

  return null;
}

export function getAllCuratedGenevaNotes(): Array<{
  id: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verseRange: string;
  title: string;
  category: string;
  content: string;
}> {
  const result: Array<{
    id: string;
    bookId: string;
    bookName: string;
    chapter: number;
    verseRange: string;
    title: string;
    category: string;
    content: string;
  }> = [];

  Object.values(GENEVA_CURATED_CHAPTERS).forEach((ch) => {
    const book = getBookById(ch.bookId);
    ch.verseNotes.forEach((vn, idx) => {
      result.push({
        id: `gen-${ch.bookId}-${ch.chapter}-${vn.verse}-${idx}`,
        bookId: ch.bookId,
        bookName: book.name,
        chapter: ch.chapter,
        verseRange: vn.verseRange,
        title: vn.theme,
        category: 'Bíblia de Genebra',
        content: vn.commentary,
      });
    });
  });

  return result;
}
