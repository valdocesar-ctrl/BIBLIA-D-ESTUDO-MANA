import { BibleBook } from '../types';

export type BookEmblemType =
  | 'scroll'
  | 'crown'
  | 'harp'
  | 'flame'
  | 'cross'
  | 'dove'
  | 'quill'
  | 'alpha';

export interface BookCoverInfo {
  author: string;
  period: string;
  keyVerseRef: string;
  keyVerseQuote: string;
  intro: string;
  emblem: BookEmblemType;
}

const BOOK_COVERS_MAP: Record<string, BookCoverInfo> = {
  // Pentateuco
  gn: {
    author: 'Moisés',
    period: 'c. 1445–1405 a.C.',
    keyVerseRef: 'Gênesis 1:1',
    keyVerseQuote: 'No princípio, Deus criou os céus e a terra.',
    intro: 'O livro das origens revela o Deus Criador, a queda da humanidade e a aliança redentora firmada com Abraão e seus descendentes.',
    emblem: 'scroll',
  },
  ex: {
    author: 'Moisés',
    period: 'c. 1445–1405 a.C.',
    keyVerseRef: 'Êxodo 15:2',
    keyVerseQuote: 'O Senhor é a minha força e o meu cântico; ele é a minha salvação.',
    intro: 'Da escravidão no Egito ao Monte Sinai, Deus liberta Seu povo com mão poderosa e estabelece Sua morada no Tabernáculo.',
    emblem: 'scroll',
  },
  lv: {
    author: 'Moisés',
    period: 'c. 1445–1405 a.C.',
    keyVerseRef: 'Levítico 19:2',
    keyVerseQuote: 'Sejam santos porque eu, o Senhor, o Deus de vocês, sou santo.',
    intro: 'Manual sagrado de adoração e santidade que aponta, por meio dos sacrifícios e do sacerdócio, para a obra perfeita de Cristo.',
    emblem: 'scroll',
  },
  nm: {
    author: 'Moisés',
    period: 'c. 1445–1405 a.C.',
    keyVerseRef: 'Números 6:24-25',
    keyVerseQuote: 'O Senhor te abençoe e te guarde; o Senhor faça resplandecer o seu rosto sobre ti.',
    intro: 'A travessia de quarenta anos pelo deserto contrasta a incredulidade humana com a paciência e fidelidade constante de Deus.',
    emblem: 'scroll',
  },
  dt: {
    author: 'Moisés',
    period: 'c. 1406 a.C.',
    keyVerseRef: 'Deuteronômio 6:5',
    keyVerseQuote: 'Ame o Senhor, o seu Deus, de todo o seu coração, de toda a sua alma e de todas as suas forças.',
    intro: 'Nas planícies de Moabe, Moisés renova a aliança diante da nova geração prestes a cruzar o Jordão rumo à Terra Prometida.',
    emblem: 'scroll',
  },

  // Históricos
  js: {
    author: 'Josué',
    period: 'c. 1400–1370 a.C.',
    keyVerseRef: 'Josué 1:9',
    keyVerseQuote: 'Seja forte e corajoso! O Senhor, o seu Deus, estará com você por onde você andar.',
    intro: 'O cumprimento fiel das promessas feitas aos patriarcas na entrada, conquista e partilha da terra de Canaã.',
    emblem: 'crown',
  },
  jz: {
    author: 'Tradicionalmente Samuel',
    period: 'c. 1375–1050 a.C.',
    keyVerseRef: 'Juízes 21:25',
    keyVerseQuote: 'Naquela época não havia rei em Israel; cada um fazia o que lhe parecia certo.',
    intro: 'Retrato dramático dos ciclos de infidelidade de Israel e da compaixão de Deus ao levantar libertadores em tempos de crise.',
    emblem: 'crown',
  },
  rt: {
    author: 'Desconhecido (tradição judaica: Samuel)',
    period: 'Época dos Juízes',
    keyVerseRef: 'Rute 1:16',
    keyVerseQuote: 'O teu povo será o meu povo, e o teu Deus será o meu Deus.',
    intro: 'Uma história íntima de lealdade, providência e redenção nos campos de Belém, preparando a linhagem do Rei Davi e do Messias.',
    emblem: 'crown',
  },
  '1sm': {
    author: 'Samuel, Natã e Gade',
    period: 'c. 1100–1010 a.C.',
    keyVerseRef: '1 Samuel 16:7',
    keyVerseQuote: 'O Senhor não vê como o homem vê: o homem vê a aparência, mas o Senhor vê o coração.',
    intro: 'A passagem do tempo dos juízes para o reino de Israel, marcada pelo ministério profético de Samuel e pela unção de Davi.',
    emblem: 'crown',
  },
  '2sm': {
    author: 'Natã e Gade',
    period: 'c. 1010–970 a.C.',
    keyVerseRef: '2 Samuel 7:16',
    keyVerseQuote: 'A sua dinastia e o seu reino permanecerão para sempre diante de mim.',
    intro: 'O apogeu do reinado de Davi em Jerusalém e a aliança eterna que aponta para o trono perpétuo do Filho de Davi.',
    emblem: 'crown',
  },
  '1rs': {
    author: 'Profetas e cronistas reais (tradição: Jeremias)',
    period: 'c. 970–853 a.C.',
    keyVerseRef: '1 Reis 8:27',
    keyVerseQuote: 'Os céus, mesmo os mais altos céus, não podem conter-te.',
    intro: 'Da glória do Templo de Salomão à divisão dos reinos e ao ministério destemido do profeta Elias contra a idolatria.',
    emblem: 'crown',
  },
  '2rs': {
    author: 'Tradição: Jeremias',
    period: 'c. 853–586 a.C.',
    keyVerseRef: '2 Reis 17:13',
    keyVerseQuote: 'O Senhor advertiu Israel e Judá por meio de todos os seus profetas: Voltem dos seus maus caminhos.',
    intro: 'Os milagres de Eliseu, os avivamentos de Ezequias e Josias e as advertências proféticas que precederam o exílio.',
    emblem: 'crown',
  },
  '1cr': {
    author: 'Esdras (cronista)',
    period: 'c. 450–430 a.C.',
    keyVerseRef: '1 Crônicas 29:11',
    keyVerseQuote: 'Teus, ó Senhor, são a grandeza, o poder, a glória, a majestade e o esplendor.',
    intro: 'Relato sacerdotal da história de Israel que destaca a linhagem real, a adoração no santuário e o zelo de Davi pela Casa de Deus.',
    emblem: 'crown',
  },
  '2cr': {
    author: 'Esdras (cronista)',
    period: 'c. 450–430 a.C.',
    keyVerseRef: '2 Crônicas 7:14',
    keyVerseQuote: 'Se o meu povo, que se chama pelo meu nome, se humilhar e orar, eu perdoarei e sararei a sua terra.',
    intro: 'A história de Judá sob o prisma da fidelidade ao Templo e da misericórdia divina sempre que o povo se volta em arrependimento.',
    emblem: 'crown',
  },
  ed: {
    author: 'Esdras',
    period: 'c. 538–457 a.C.',
    keyVerseRef: 'Esdras 7:10',
    keyVerseQuote: 'Esdras havia dedicado o coração a estudar a Lei do Senhor, a praticá-la e a ensiná-la.',
    intro: 'O retorno dos exilados da Babilônia, a reedificação do altar e do Templo e o avivamento pela leitura das Escrituras.',
    emblem: 'crown',
  },
  ne: {
    author: 'Neemias',
    period: 'c. 445–425 a.C.',
    keyVerseRef: 'Neemias 8:10',
    keyVerseQuote: 'A alegria do Senhor é a nossa força.',
    intro: 'Em meio a oposição externa, Neemias lidera a reconstrução dos muros de Jerusalém e uma profunda renovação espiritual.',
    emblem: 'crown',
  },
  et: {
    author: 'Desconhecido',
    period: 'c. 483–473 a.C.',
    keyVerseRef: 'Ester 4:14',
    keyVerseQuote: 'Quem sabe se não foi para um momento como este que você chegou à posição de rainha?',
    intro: 'Mesmo sem mencionar explicitamente o nome de Deus, cada página revela Sua providência invisível preservando o Seu povo.',
    emblem: 'crown',
  },

  // Poéticos
  jo_at: {
    author: 'Desconhecido',
    period: 'Era Patriarcal',
    keyVerseRef: 'Jó 19:25',
    keyVerseQuote: 'Eu sei que o meu Redentor vive, e que no fim se levantará sobre a terra.',
    intro: 'Um diálogo poético profundo sobre a dor, os limites da sabedoria humana e a confiança no Deus soberano e redentor.',
    emblem: 'harp',
  },
  sl: {
    author: 'Davi, Asafe, filhos de Corá, Moisés, Salomão e outros',
    period: 'c. 1410–430 a.C.',
    keyVerseRef: 'Salmos 23:1',
    keyVerseQuote: 'O Senhor é o meu pastor; de nada terei falta.',
    intro: 'O livro de orações e cânticos de Israel: expressa toda a alma humana diante de Deus em louvor, súplica, lamento e esperança messiânica.',
    emblem: 'harp',
  },
  pv: {
    author: 'Salomão, Agur e Lemuel',
    period: 'c. 950–700 a.C.',
    keyVerseRef: 'Provérbios 1:7',
    keyVerseQuote: 'O temor do Senhor é o princípio do conhecimento.',
    intro: 'Pérolas concisas de sabedoria celestial aplicadas às escolhas, palavras, trabalho, família e caráter no cotidiano.',
    emblem: 'harp',
  },
  ec: {
    author: 'Salomão (o Pregador)',
    period: 'c. 935 a.C.',
    keyVerseRef: 'Eclesiastes 12:13',
    keyVerseQuote: 'Tema a Deus e obedeça aos seus mandamentos, porque isso é o essencial para o homem.',
    intro: 'Uma busca honesta pelo sentido da vida debaixo do sol, concluindo que a plenitude só existe em comunhão com o Criador.',
    emblem: 'harp',
  },
  ct: {
    author: 'Salomão',
    period: 'c. 965 a.C.',
    keyVerseRef: 'Cânticos 8:7',
    keyVerseQuote: 'Muitas águas não podem apagar o amor, nem os rios afogá-lo.',
    intro: 'Celebração lírica da pureza, beleza e entrega do amor conjugal como reflexo do amor de Deus pelo Seu povo.',
    emblem: 'harp',
  },

  // Profetas Maiores
  is: {
    author: 'Isaías',
    period: 'c. 740–680 a.C.',
    keyVerseRef: 'Isaías 53:5',
    keyVerseQuote: 'Ele foi transpassado por causa das nossas transgressões; o castigo que nos trouxe paz estava sobre ele.',
    intro: 'Chamado de “o quinto evangelho”, anuncia o Santo de Israel, o consolo futuro e a glória do Servo Sofredor messiânico.',
    emblem: 'flame',
  },
  jr: {
    author: 'Jeremias',
    period: 'c. 627–585 a.C.',
    keyVerseRef: 'Jeremias 29:11',
    keyVerseQuote: 'Planos de dar a vocês esperança e um futuro.',
    intro: 'Entre lágrimas pela ruína de Jerusalém, o profeta anuncia a esperança luminosa de uma Nova Aliança gravada no coração.',
    emblem: 'flame',
  },
  lm: {
    author: 'Jeremias',
    period: 'c. 586 a.C.',
    keyVerseRef: 'Lamentações 3:22-23',
    keyVerseQuote: 'As suas misericórdias são inesgotáveis. Renovam-se a cada manhã; grande é a sua fidelidade!',
    intro: 'Cinco poemas de luto pela queda de Jerusalém que culminam em uma das confissões mais sublimes da fidelidade de Deus.',
    emblem: 'flame',
  },
  ez: {
    author: 'Ezequiel',
    period: 'c. 593–571 a.C.',
    keyVerseRef: 'Ezequiel 36:26',
    keyVerseQuote: 'Darei a vocês um coração novo e porei um espírito novo em vocês.',
    intro: 'Junto ao rio Quebar, visões majestosas revelam que a glória do Senhor não está presa a edifícios e promete ressuscitar ossos secos.',
    emblem: 'flame',
  },
  dn: {
    author: 'Daniel',
    period: 'c. 605–536 a.C.',
    keyVerseRef: 'Daniel 2:44',
    keyVerseQuote: 'O Deus dos céus estabelecerá um reino que jamais será destruído.',
    intro: 'Fidelidade inegociável na corte da Babilônia unida a visões proféticas sobre a sucessão dos impérios e o Reino eterno do Filho do Homem.',
    emblem: 'flame',
  },

  // Profetas Menores
  os: {
    author: 'Oseias',
    period: 'c. 755–715 a.C.',
    keyVerseRef: 'Oseias 6:6',
    keyVerseQuote: 'Pois desejo misericórdia, não sacrifícios, e conhecimento de Deus em vez de holocaustos.',
    intro: 'O drama pessoal do profeta espelha o amor persistente de Deus que busca resgatar uma nação infiel.',
    emblem: 'flame',
  },
  jl: {
    author: 'Joel',
    period: 'c. 835 a.C.',
    keyVerseRef: 'Joel 2:28',
    keyVerseQuote: 'Derramarei do meu Espírito sobre todos os povos.',
    intro: 'De uma praga devastadora à promessa de restauração plena e do derramamento do Espírito no grande Dia do Senhor.',
    emblem: 'flame',
  },
  am: {
    author: 'Amós',
    period: 'c. 760–750 a.C.',
    keyVerseRef: 'Amós 5:24',
    keyVerseQuote: 'Corra a retidão como um rio, a justiça como um ribeiro perene!',
    intro: 'O boiadeiro de Tecoa confronta a ostentação vazia e convoca Israel à justiça social e ao culto verdadeiro.',
    emblem: 'flame',
  },
  ob: {
    author: 'Obadias',
    period: 'c. 586 a.C.',
    keyVerseRef: 'Obadias 1:15',
    keyVerseQuote: 'Como você fez, assim lhe será feito; o seu mal retornará sobre a sua própria cabeça.',
    intro: 'O livro mais curto do Antigo Testamento proclama que a soberba das nações cai diante do triunfo do Reino do Senhor.',
    emblem: 'flame',
  },
  jn: {
    author: 'Jonas',
    period: 'c. 780–750 a.C.',
    keyVerseRef: 'Jonas 2:9',
    keyVerseQuote: 'Do Senhor vem a salvação.',
    intro: 'A fuga do profeta e a conversão de Nínive revelam o alcance compassivo da misericórdia de Deus além de todas as fronteiras.',
    emblem: 'flame',
  },
  mq: {
    author: 'Miqueias',
    period: 'c. 735–700 a.C.',
    keyVerseRef: 'Miqueias 6:8',
    keyVerseQuote: 'Praticar a justiça, amar a fidelidade e andar humildemente com o seu Deus.',
    intro: 'Alterna denúncias de injustiça com a promessa luminosa de que o Governador eterno nascerá em Belém Efrata.',
    emblem: 'flame',
  },
  na: {
    author: 'Naum',
    period: 'c. 663–612 a.C.',
    keyVerseRef: 'Naum 1:7',
    keyVerseQuote: 'O Senhor é bom, um refúgio em tempos de angústia. Ele protege os que nele confiam.',
    intro: 'Palavra de consolo para Judá que anuncia a justiça paciente, porém inevitável, sobre a opressora Nínive.',
    emblem: 'flame',
  },
  hc: {
    author: 'Habacuque',
    period: 'c. 612–605 a.C.',
    keyVerseRef: 'Habacuque 2:4',
    keyVerseQuote: 'O justo viverá pela sua fé.',
    intro: 'Das perguntas angustiadas do profeta à mais serena canção de confiança: ainda que a figueira não floresça, alegrar-me-ei no Senhor.',
    emblem: 'flame',
  },
  sf: {
    author: 'Sofonias',
    period: 'c. 630–620 a.C.',
    keyVerseRef: 'Sofonias 3:17',
    keyVerseQuote: 'O Senhor, o seu Deus, está em seu meio, poderoso para salvar. Ele se regozijará em você.',
    intro: 'Adverte sobre o juízo purificador do Dia do Senhor e canta o júbilo terno de Deus sobre o remanescente humilde.',
    emblem: 'flame',
  },
  ag: {
    author: 'Ageu',
    period: '520 a.C.',
    keyVerseRef: 'Ageu 2:9',
    keyVerseQuote: 'A glória deste novo templo será maior do que a do antigo, diz o Senhor dos Exércitos.',
    intro: 'Chamado direto aos repatriados para priorizar a reconstrução da Casa do Senhor acima do conforto próprio.',
    emblem: 'flame',
  },
  zc: {
    author: 'Zacarias',
    period: '520–480 a.C.',
    keyVerseRef: 'Zacarias 4:6',
    keyVerseQuote: 'Não por força nem por violência, mas pelo meu Espírito, diz o Senhor dos Exércitos.',
    intro: 'Visões noturnas ricas em simbolismo profético que prefiguram o Messias entrando humildemente em Jerusalém e sendo traspassado.',
    emblem: 'flame',
  },
  ml: {
    author: 'Malaquias',
    period: 'c. 435–420 a.C.',
    keyVerseRef: 'Malaquias 4:2',
    keyVerseQuote: 'Para vocês que reverenciam o meu nome, o sol da justiça se levantará trazendo cura em suas asas.',
    intro: 'Última voz profética do Antigo Testamento, exortando à devoção sincera enquanto prepara o caminho para o Precursor e o Messias.',
    emblem: 'flame',
  },

  // Novo Testamento - Evangelhos
  mt: {
    author: 'Mateus (Levi)',
    period: 'c. 55–65 d.C.',
    keyVerseRef: 'Mateus 28:19-20',
    keyVerseQuote: 'Eis que estou com vocês todos os dias, até o fim dos tempos.',
    intro: 'Apresenta Jesus de Nazaré como o Rei prometido e o cumprimento vivo da Lei e dos Profetas, culminando na Grande Comissão.',
    emblem: 'cross',
  },
  mc: {
    author: 'João Marcos',
    period: 'c. 55–65 d.C.',
    keyVerseRef: 'Marcos 10:45',
    keyVerseQuote: 'O Filho do Homem não veio para ser servido, mas para servir e dar a sua vida em resgate por muitos.',
    intro: 'Narrativa vívida e imediata que retrata Jesus em ação compassiva, conduzindo o leitor da Galileia até a cruz.',
    emblem: 'cross',
  },
  lc: {
    author: 'Lucas',
    period: 'c. 60–62 d.C.',
    keyVerseRef: 'Lucas 19:10',
    keyVerseQuote: 'O Filho do Homem veio buscar e salvar o que estava perdido.',
    intro: 'Relato histórico cuidadoso que destaca a graça universal do Salvador pelos humildes, gentios, mulheres e quebrantados.',
    emblem: 'cross',
  },
  jo: {
    author: 'Apóstolo João',
    period: 'c. 85–90 d.C.',
    keyVerseRef: 'João 1:14',
    keyVerseQuote: 'E o Verbo se fez carne e habitou entre nós, cheio de graça e de verdade.',
    intro: 'O Evangelho teológico que revela a divindade eterna de Cristo por meio de sete sinais e dos célebres “Eu Sou”, para que creiamos e tenhamos vida.',
    emblem: 'cross',
  },

  // Histórico NT
  at: {
    author: 'Lucas',
    period: 'c. 62–64 d.C.',
    keyVerseRef: 'Atos 1:8',
    keyVerseQuote: 'Receberão poder quando o Espírito Santo descer sobre vocês, e serão minhas testemunhas até os confins da terra.',
    intro: 'A expansão imparável do Evangelho de Jerusalém até Roma pelo poder do Espírito Santo na vida dos apóstolos e da Igreja nascente.',
    emblem: 'dove',
  },

  // Cartas Paulinas
  rm: {
    author: 'Apóstolo Paulo',
    period: 'c. 57 d.C.',
    keyVerseRef: 'Romanos 1:16',
    keyVerseQuote: 'Não me envergonho do evangelho, porque é o poder de Deus para a salvação de todo aquele que crê.',
    intro: 'A mais abrangente exposição do Evangelho: justificação pela fé, vida no Espírito e a glória da graça soberana de Deus.',
    emblem: 'quill',
  },
  '1co': {
    author: 'Apóstolo Paulo',
    period: 'c. 55 d.C.',
    keyVerseRef: '1 Coríntios 13:13',
    keyVerseQuote: 'Agora permanecem a fé, a esperança e o amor. Porém o maior destes é o amor.',
    intro: 'Conselhos pastorais firmes e cheios de graça sobre unidade, santidade, dons espirituais e a certeza da ressurreição.',
    emblem: 'quill',
  },
  '2co': {
    author: 'Apóstolo Paulo',
    period: 'c. 56 d.C.',
    keyVerseRef: '2 Coríntios 12:9',
    keyVerseQuote: 'A minha graça te basta, pois o meu poder se aperfeiçoa na fraqueza.',
    intro: 'A carta mais pessoal de Paulo, celebrando o ministério da reconciliação e o tesouro do Evangelho em vasos de barro.',
    emblem: 'quill',
  },
  gl: {
    author: 'Apóstolo Paulo',
    period: 'c. 49 d.C.',
    keyVerseRef: 'Gálatas 2:20',
    keyVerseQuote: 'Já não sou eu quem vive, mas Cristo vive em mim.',
    intro: 'Manifesto vibrante da liberdade cristã: a salvação vem pela fé em Cristo, não por obras da lei, produzindo o fruto do Espírito.',
    emblem: 'quill',
  },
  ef: {
    author: 'Apóstolo Paulo',
    period: 'c. 60–62 d.C.',
    keyVerseRef: 'Efésios 2:8-9',
    keyVerseQuote: 'Pela graça vocês são salvos, por meio da fé, e isto não vem de vocês, é dom de Deus.',
    intro: 'Contempla as bênçãos espirituais nas regiões celestiais, a Igreja como corpo unido de Cristo e a armadura de Deus.',
    emblem: 'quill',
  },
  fp: {
    author: 'Apóstolo Paulo',
    period: 'c. 61 d.C.',
    keyVerseRef: 'Filipenses 4:13',
    keyVerseQuote: 'Tudo posso naquele que me fortalece.',
    intro: 'Escrita da prisão, transborda alegria, humildade segundo o coração de Cristo e paz que guarda a mente.',
    emblem: 'quill',
  },
  cl: {
    author: 'Apóstolo Paulo',
    period: 'c. 60–62 d.C.',
    keyVerseRef: 'Colossenses 1:16-17',
    keyVerseQuote: 'Nele foram criadas todas as coisas; ele é antes de todas as coisas, e nele tudo subsiste.',
    intro: 'Exalta a suficiência absoluta e a supremacia cósmica de Cristo acima de toda filosofia ou tradição humana.',
    emblem: 'quill',
  },
  '1ts': {
    author: 'Apóstolo Paulo',
    period: 'c. 51 d.C.',
    keyVerseRef: '1 Tessalonicenses 4:17',
    keyVerseQuote: 'E assim estaremos para sempre com o Senhor.',
    intro: 'Encorajamento carinhoso a uma igreja jovem para viver em santidade e esperança diante da volta do Senhor.',
    emblem: 'quill',
  },
  '2ts': {
    author: 'Apóstolo Paulo',
    period: 'c. 51–52 d.C.',
    keyVerseRef: '2 Tessalonicenses 3:3',
    keyVerseQuote: 'O Senhor é fiel; ele os fortalecerá e os guardará do Maligno.',
    intro: 'Esclarece equívocos sobre o Dia do Senhor e incentiva a perseverança serena no trabalho diário.',
    emblem: 'quill',
  },
  '1tm': {
    author: 'Apóstolo Paulo',
    period: 'c. 63–65 d.C.',
    keyVerseRef: '1 Timóteo 4:12',
    keyVerseQuote: 'Seja um exemplo para os fiéis na palavra, no procedimento, no amor, na fé e na pureza.',
    intro: 'Instruções sábias ao jovem pastor Timóteo sobre a sã doutrina, oração pública e caráter na liderança da igreja.',
    emblem: 'quill',
  },
  '2tm': {
    author: 'Apóstolo Paulo',
    period: 'c. 67 d.C.',
    keyVerseRef: '2 Timóteo 4:7',
    keyVerseQuote: 'Combati o bom combate, terminei a corrida, guardei a fé.',
    intro: 'O testamento espiritual final de Paulo antes do martírio: chama à coragem, fidelidade à Palavra e perseverança até o fim.',
    emblem: 'quill',
  },
  tt: {
    author: 'Apóstolo Paulo',
    period: 'c. 63–65 d.C.',
    keyVerseRef: 'Tito 2:11',
    keyVerseQuote: 'A graça de Deus se manifestou salvadora a todos os homens.',
    intro: 'Mostra como a sã doutrina gera boas obras visíveis, ordem nas igrejas de Creta e testemunho íntegro.',
    emblem: 'quill',
  },
  fm: {
    author: 'Apóstolo Paulo',
    period: 'c. 60–62 d.C.',
    keyVerseRef: 'Filemom 1:16',
    keyVerseQuote: 'Não mais como escravo, mas acima de escravo, como irmão amado.',
    intro: 'Pequena obra-prima de reconciliação cristã onde o Evangelho transforma relações sociais em fraternidade genuína.',
    emblem: 'quill',
  },

  // Cartas Gerais
  hb: {
    author: 'Desconhecido (estilo apostólico)',
    period: 'c. 65–69 d.C.',
    keyVerseRef: 'Hebreus 12:2',
    keyVerseQuote: 'Tendo os olhos fitos em Jesus, autor e consumador da nossa fé.',
    intro: 'Sermão majestoso que demonstra a superioridade definitiva de Cristo e da Nova Aliança sobre todos os ritos antigos.',
    emblem: 'quill',
  },
  tg: {
    author: 'Tiago, irmão do Senhor',
    period: 'c. 45–49 d.C.',
    keyVerseRef: 'Tiago 1:22',
    keyVerseQuote: 'Sejam praticantes da palavra, e não apenas ouvintes.',
    intro: 'Sabedoria prática em moldes dos Provérbios que une fé autêntica, domínio da língua, compaixão e oração perseverante.',
    emblem: 'quill',
  },
  '1pe': {
    author: 'Apóstolo Pedro',
    period: 'c. 62–64 d.C.',
    keyVerseRef: '1 Pedro 1:3',
    keyVerseQuote: 'Nos regenerou para uma esperança viva, por meio da ressurreição de Jesus Cristo.',
    intro: 'Fortalece peregrinos em meio a provações, lembrando-os de sua identidade real como sacerdócio santo.',
    emblem: 'quill',
  },
  '2pe': {
    author: 'Apóstolo Pedro',
    period: 'c. 65–68 d.C.',
    keyVerseRef: '2 Pedro 3:18',
    keyVerseQuote: 'Cresçam na graça e no conhecimento de nosso Senhor e Salvador Jesus Cristo.',
    intro: 'Alerta contra falsos ensinos e exorta à vigilância espiritual diante da promessa segura de novos céus e nova terra.',
    emblem: 'quill',
  },
  '1jo': {
    author: 'Apóstolo João',
    period: 'c. 85–95 d.C.',
    keyVerseRef: '1 João 4:8',
    keyVerseQuote: 'Quem não ama não conhece a Deus, porque Deus é amor.',
    intro: 'Certeza da vida eterna fundamentada na comunhão com Deus na luz, na obediência alegre e no amor fraternal.',
    emblem: 'quill',
  },
  '2jo': {
    author: 'Apóstolo João',
    period: 'c. 85–95 d.C.',
    keyVerseRef: '2 João 1:6',
    keyVerseQuote: 'Este é o amor: que andemos em obediência aos seus mandamentos.',
    intro: 'Breve exortação a caminhar juntos na verdade de Cristo com discernimento amoroso diante de ensinamentos enganosos.',
    emblem: 'quill',
  },
  '3jo': {
    author: 'Apóstolo João',
    period: 'c. 85–95 d.C.',
    keyVerseRef: '3 João 1:11',
    keyVerseQuote: 'Não imite o que é mau, mas o que é bom. Quem faz o bem é de Deus.',
    intro: 'Elogia a hospitalidade generosa de Gaio aos missionários itinerantes e incentiva a cooperação com a verdade.',
    emblem: 'quill',
  },
  jd: {
    author: 'Judas, irmão de Tiago',
    period: 'c. 65–80 d.C.',
    keyVerseRef: 'Judas 1:24',
    keyVerseQuote: 'Àquele que é poderoso para impedi-los de cair e para apresentá-los diante da sua glória sem mácula.',
    intro: 'Convocação vigorosa para defender a fé apostólica, encerrada com uma das doxologias mais gloriosas da Escritura.',
    emblem: 'quill',
  },

  // Profético
  ap: {
    author: 'Apóstolo João',
    period: 'c. 95 d.C.',
    keyVerseRef: 'Apocalipse 21:5',
    keyVerseQuote: 'Eis que faço novas todas as coisas.',
    intro: 'Revelação simbólica e triunfante de Jesus Cristo glorificado, conduzindo a história até a vitória final do Cordeiro e a Nova Jerusalém.',
    emblem: 'alpha',
  },
};

export function getBookCoverData(book: BibleBook): BookCoverInfo {
  const found = BOOK_COVERS_MAP[book.id];
  if (found) return found;

  return {
    author: 'Inspiração Sagrada',
    period: book.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento',
    keyVerseRef: `${book.name} 1:1`,
    keyVerseQuote: book.theme || 'Toda a Escritura é inspirada por Deus e útil para o ensino.',
    intro: book.theme || `Livro canônico pertencente à seção ${book.category}.`,
    emblem: book.testament === 'AT' ? 'scroll' : 'quill',
  };
}
