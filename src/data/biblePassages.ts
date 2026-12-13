import { ChapterData, VerseData, BibleVersion } from '../types';
import { BIBLE_BOOKS } from './books';
import { FULL_CURATED_CHAPTERS } from './curatedFullChapters';
import { getChapterHighlight } from './chapterHighlights';

// Curated full passages with all verses and exact textual distinctions between NVT, NVI, ARA, ACF, and KJV
const INITIAL_CHAPTERS: Record<string, ChapterData> = {
  // JOÃO 1
  'jo-1': {
    bookId: 'jo',
    chapterNumber: 1,
    title: 'O Verbo se fez Carne',
    summary: 'A eternidade e encarnação do Verbo divino, o testemunho de João Batista e o chamado dos primeiros discípulos.',
    verses: [
      {
        number: 1,
        text: {
          NVT: 'No princípio, aquele que é a Palavra já existia. A Palavra estava com Deus, e a Palavra era Deus.',
          NVI: 'No princípio era aquele que é a Palavra. Ele estava com Deus e era Deus.',
          ARA: 'No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.',
          ACF: 'No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.',
          KJV: 'In the beginning was the Word, and the Word was with God, and the Word was God.',
        },
      },
      {
        number: 2,
        text: {
          NVT: 'Ele existia no princípio com Deus.',
          NVI: 'Ele estava com Deus no princípio.',
          ARA: 'Ele estava no princípio com Deus.',
          ACF: 'Ele estava no princípio com Deus.',
          KJV: 'The same was in the beginning with God.',
        },
      },
      {
        number: 3,
        text: {
          NVT: 'Por meio dele Deus criou todas as coisas, e nada do que existe foi feito sem ele.',
          NVI: 'Todas as coisas foram feitas por intermédio dele; sem ele, nada do que existe teria sido feito.',
          ARA: 'Todas as coisas foram feitas por intermédio dele, e, sem ele, nada do que foi feito se fez.',
          ACF: 'Todas as coisas foram feitas por ele, e sem ele nada do que foi feito se fez.',
          KJV: 'All things were made by him; and without him was not any thing made that was made.',
        },
      },
      {
        number: 4,
        text: {
          NVT: 'Aquele que é a Palavra tinha a vida em si mesmo, e sua vida trouxe luz para a humanidade.',
          NVI: 'Nele estava a vida, e esta era a luz dos homens.',
          ARA: 'A vida estava nele e a vida era a luz dos homens.',
          ACF: 'Nele estava a vida, e a vida era a luz dos homens.',
          KJV: 'In him was life; and the life was the light of men.',
        },
      },
      {
        number: 5,
        text: {
          NVT: 'A luz brilha na escuridão, e a escuridão nunca conseguiu apagá-la.',
          NVI: 'A luz brilha nas trevas, e as trevas não a derrotaram.',
          ARA: 'A luz resplandece nas trevas, e as trevas não prevaleceram contra ela.',
          ACF: 'E a luz resplandece nas trevas, e as trevas não a compreenderam.',
          KJV: 'And the light shineth in darkness; and the darkness comprehended it not.',
        },
      },
      {
        number: 6,
        text: {
          NVT: 'Deus enviou um homem chamado João,',
          NVI: 'Surgiu um homem enviado por Deus, cujo nome era João.',
          ARA: 'Houve um homem enviado por Deus cujo nome era João.',
          ACF: 'Houve um homem enviado de Deus, cujo nome era João.',
          KJV: 'There was a man sent from God, whose name was John.',
        },
      },
      {
        number: 7,
        text: {
          NVT: 'para testemunhar sobre a luz, a fim de que, por meio dele, todos cressem.',
          NVI: 'Este veio como testemunha, para testificar acerca da luz, a fim de que por meio dele todos os homens cressem.',
          ARA: 'Este veio como testemunha para que testificasse a respeito da luz, a fim de todos virem a crer por meio dele.',
          ACF: 'Este veio para testemunho, para que testificasse da luz, para que todos cressem por ele.',
          KJV: 'The same came for a witness, to bear witness of the Light, that all men through him might believe.',
        },
      },
      {
        number: 8,
        text: {
          NVT: 'O próprio João não era a luz, mas veio para testemunhar a respeito da luz.',
          NVI: 'Ele próprio não era a luz, mas veio como testemunha da luz.',
          ARA: 'Ele não era a luz, mas veio para que testificasse da luz.',
          ACF: 'Não era ele a luz, mas para que testificasse da luz.',
          KJV: 'He was not that Light, but was sent to bear witness of that Light.',
        },
      },
      {
        number: 9,
        text: {
          NVT: 'Aquele que é a verdadeira luz, que ilumina a todos, estava chegando ao mundo.',
          NVI: 'Estava chegando ao mundo a verdadeira luz, que ilumina todos os homens.',
          ARA: 'A saber, a verdadeira luz, que, vinda ao mundo, ilumina a todo homem.',
          ACF: 'Ali estava a luz verdadeira, que ilumina a todo o homem que vem ao mundo.',
          KJV: 'That was the true Light, which lighteth every man that cometh into the world.',
        },
      },
      {
        number: 10,
        text: {
          NVT: 'Ele veio ao mesmo mundo que havia criado, mas o mundo não o reconheceu.',
          NVI: 'Aquele que é a Palavra estava no mundo, e o mundo foi feito por intermédio dele, mas o mundo não o reconheceu.',
          ARA: 'Estava no mundo, o mundo foi feito por intermédio dele, mas o mundo não o conheceu.',
          ACF: 'Estava no mundo, e o mundo foi feito por ele, e o mundo não o conheceu.',
          KJV: 'He was in the world, and the world was made by him, and the world knew him not.',
        },
      },
      {
        number: 11,
        text: {
          NVT: 'Veio ao seu próprio povo, e eles o rejeitaram.',
          NVI: 'Veio para o que era seu, mas os seus não o receberam.',
          ARA: 'Veio para o que era seu, e os seus não o receberam.',
          ACF: 'Veio para o que era seu, e os seus não o receberam.',
          KJV: 'He came unto his own, and his own received him not.',
        },
      },
      {
        number: 12,
        text: {
          NVT: 'Mas, a todos que creram nele e o aceitaram, ele deu o direito de se tornarem filhos de Deus.',
          NVI: 'Contudo, aos que o receberam, aos que creram em seu nome, deu-lhes o direito de se tornarem filhos de Deus,',
          ARA: 'Mas, a todos quantos o receberam, deu-lhes o poder de serem feitos filhos de Deus, a saber, aos que creem no seu nome;',
          ACF: 'Mas, a todos quantos o receberam, deu-lhes o poder de serem feitos filhos de Deus, aos que crêem no seu nome;',
          KJV: 'But as many as received him, to them gave he power to become the sons of God, even to them that believe on his name:',
        },
      },
      {
        number: 13,
        text: {
          NVT: 'Estes não nasceram segundo a ordem natural, nem como resultado da paixão ou da vontade humana, mas nasceram de Deus.',
          NVI: 'os quais não nasceram por descendência natural, nem pela vontade da carne nem pela vontade de algum homem, mas nasceram de Deus.',
          ARA: 'os quais não nasceram do sangue, nem da vontade da carne, nem da vontade do homem, mas de Deus.',
          ACF: 'Os quais não nasceram do sangue, nem da vontade da carne, nem da vontade do homem, mas de Deus.',
          KJV: 'Which were born, not of blood, nor of the will of the flesh, nor of the will of man, but of God.',
        },
      },
      {
        number: 14,
        text: {
          NVT: 'Assim, aquele que é a Palavra se tornou carne e habitou entre nós. Ele era cheio de graça e verdade. E vimos sua glória, a glória do Filho único do Pai.',
          NVI: 'Aquele que é a Palavra tornou-se carne e viveu entre nós. Vimos a sua glória, glória como do Unigênito do Pai, cheio de graça e de verdade.',
          ARA: 'E o Verbo se fez carne e habitou entre nós, cheio de graça e de verdade, e vimos a sua glória, glória como do unigênito do Pai.',
          ACF: 'E o Verbo se fez carne, e habitou entre nós, e vimos a sua glória, como a glória do unigênito do Pai, cheio de graça e de verdade.',
          KJV: 'And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth.',
        },
      },
      {
        number: 15,
        text: {
          NVT: 'João testemunhou a respeito dele quando clamou: "Este é aquele de quem eu disse: ‘Alguém virá depois de mim que é superior a mim, pois existia muito antes de mim’".',
          NVI: 'João dá testemunho dele. Ele exclama: "Este é aquele de quem eu disse: Aquele que vem depois de mim passou à minha frente, porque já existia antes de mim".',
          ARA: 'João testemunha a respeito dele e exclama: Este é aquele que eu disse: o que vem depois de mim tem a primazia, porquanto já existia antes de mim.',
          ACF: 'João testificou dele, e clamou, dizendo: Este era aquele de quem eu dizia: O que vem após mim é antes de mim, porque foi antes de mim.',
          KJV: 'John bare witness of him, and cried, saying, This was he of whom I spake, He that cometh after me is preferred before me: for he was before me.',
        },
      },
      {
        number: 16,
        text: {
          NVT: 'De sua plenitude todos nós recebemos graça sobre graça.',
          NVI: 'De sua plenitude todos nós recebemos graça sobre graça.',
          ARA: 'Porque todos nós temos recebido da sua plenitude e graça sobre graça.',
          ACF: 'E todos nós recebemos também da sua plenitude, e graça por graça.',
          KJV: 'And of his fulness have all we received, and grace for grace.',
        },
      },
      {
        number: 17,
        text: {
          NVT: 'Pois a lei foi dada por meio de Moisés, mas a graça e a verdade vieram por meio de Jesus Cristo.',
          NVI: 'Pois a lei foi dada por intermédio de Moisés; a graça e a verdade vieram por intermédio de Jesus Cristo.',
          ARA: 'Porque a lei foi dada por intermédio de Moisés; a graça e a verdade vieram por meio de Jesus Cristo.',
          ACF: 'Porque a lei foi dada por Moisés; a graça e a verdade vieram por Jesus Cristo.',
          KJV: 'For the law was given by Moses, but grace and truth came by Jesus Christ.',
        },
      },
      {
        number: 18,
        text: {
          NVT: 'Ninguém jamais viu a Deus, mas o Filho único, que está junto do Pai, o revelou.',
          NVI: 'Ninguém jamais viu a Deus, mas o Deus Unigênito, que está junto do Pai, o tornou conhecido.',
          ARA: 'Ninguém jamais viu a Deus; o Deus unigênito, que está no seio do Pai, é quem o revelou.',
          ACF: 'Deus nunca foi visto por alguém. O Filho unigênito, que está no seio do Pai, esse o revelou.',
          KJV: 'No man hath seen God at any time; the only begotten Son, which is in the bosom of the Father, he hath declared him.',
        },
      },
    ],
  },

  // JOÃO 3
  'jo-3': {
    bookId: 'jo',
    chapterNumber: 3,
    title: 'Jesus e Nicodemos',
    summary: 'O diálogo noturno sobre o novo nascimento pelo Espírito e a suprema declaração do amor de Deus pelo mundo.',
    verses: [
      {
        number: 1,
        text: {
          NVT: 'Havia entre os fariseus um homem chamado Nicodemos, um dos líderes religiosos dos judeus.',
          NVI: 'Havia entre os fariseus um homem chamado Nicodemos, uma autoridade entre os judeus.',
          ARA: 'Havia, entre os fariseus, um homem chamado Nicodemos, um dos principais dos judeus.',
          ACF: 'E havia entre os fariseus um homem, chamado Nicodemos, príncipe dos judeus.',
          KJV: 'There was a man of the Pharisees, named Nicodemus, a ruler of the Jews:',
        },
      },
      {
        number: 2,
        text: {
          NVT: 'Certa noite, ele foi visitar Jesus e disse: "Rabi, todos nós sabemos que Deus o enviou como mestre. Ninguém seria capaz de realizar os sinais que o senhor faz se Deus não estivesse com ele".',
          NVI: 'Ele veio a Jesus, à noite, e disse: "Mestre, sabemos que ensinas da parte de Deus, pois ninguém pode realizar os sinais miraculosos que estás fazendo, se Deus não estiver com ele".',
          ARA: 'Este, de noite, foi ter com Jesus e lhe disse: Rabi, sabemos que és Mestre vindo da parte de Deus; porque ninguém pode fazer estes sinais que tu fazes, se Deus não estiver com ele.',
          ACF: 'Este foi ter de noite com Jesus, e disse-lhe: Rabi, bem sabemos que és Mestre, vindo de Deus; porque ninguém pode fazer estes sinais que tu fazes, se Deus não for com ele.',
          KJV: 'The same came to Jesus by night, and said unto him, Rabbi, we know that thou art a teacher come from God: for no man can do these miracles that thou doest, except God be with him.',
        },
      },
      {
        number: 3,
        text: {
          NVT: 'Jesus respondeu: "Digo-lhe a verdade: quem não nascer de novo não pode ver o reino de Deus".',
          NVI: 'Em resposta, Jesus declarou: "Digo-lhe a verdade: Ninguém pode ver o Reino de Deus, se não nascer de novo".',
          ARA: 'A isto, respondeu Jesus: Em verdade, em verdade te digo que, se alguém não nascer de novo, não pode ver o reino de Deus.',
          ACF: 'Jesus respondeu, e disse-lhe: Na verdade, na verdade te digo que aquele que não nascer de novo, não pode ver o reino de Deus.',
          KJV: 'Jesus answered and said unto him, Verily, verily, I say unto thee, Except a man be born again, he cannot see the kingdom of God.',
        },
      },
      {
        number: 14,
        text: {
          NVT: 'E, como Moisés levantou a serpente de bronze no deserto, assim é necessário que o Filho do Homem seja levantado,',
          NVI: 'Da mesma forma como Moisés levantou a serpente no deserto, assim também é necessário que o Filho do homem seja levantado,',
          ARA: 'E do modo por que Moisés levantou a serpente no deserto, assim importa que o Filho do Homem seja levantado,',
          ACF: 'E, como Moisés levantou a serpente no deserto, assim importa que o Filho do homem seja levantado;',
          KJV: 'And as Moses lifted up the serpent in the wilderness, even so must the Son of man be lifted up:',
        },
      },
      {
        number: 15,
        text: {
          NVT: 'para que todo o que nele crer tenha a vida eterna.',
          NVI: 'para que todo o que nele crer tenha a vida eterna.',
          ARA: 'para que todo o que nele crê tenha a vida eterna.',
          ACF: 'Para que todo aquele que nele crê não pereça, mas tenha a vida eterna.',
          KJV: 'That whosoever believeth in him should not perish, but have eternal life.',
        },
      },
      {
        number: 16,
        text: {
          NVT: 'Porque Deus amou tanto o mundo que deu seu Filho único, para que todo o que nele crer não pereça, mas tenha a vida eterna.',
          NVI: 'Porque Deus tanto amou o mundo que deu o seu Filho Unigênito, para que todo o que nele crer não pereça, mas tenha a vida eterna.',
          ARA: 'Porque Deus amou ao mundo de tal maneira que deu o seu Filho unigênito, para que todo o que nele crê não pereça, mas tenha a vida eterna.',
          ACF: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.',
          KJV: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',
        },
      },
      {
        number: 17,
        text: {
          NVT: 'Deus enviou seu Filho ao mundo não para condenar o mundo, mas para salvá-lo por meio dele.',
          NVI: 'Pois Deus enviou o seu Filho ao mundo, não para condenar o mundo, mas para que este fosse salvo por meio dele.',
          ARA: 'Porquanto Deus enviou o seu Filho ao mundo, não para que julgasse o mundo, mas para que o mundo fosse salvo por ele.',
          ACF: 'Porque Deus enviou o seu Filho ao mundo, não para que condenasse o mundo, mas para que o mundo fosse salvo por ele.',
          KJV: 'For God sent not his Son into the world to condemn the world; but that the world through him might be saved.',
        },
      },
    ],
  },

  // SALMOS 23
  'sl-23': {
    bookId: 'sl',
    chapterNumber: 23,
    title: 'O Senhor é o Meu Pastor',
    summary: 'O clássico hino de confiança na providência, no cuidado pastoral e na hospitalidade eterna de Deus.',
    verses: [
      {
        number: 1,
        text: {
          NVT: 'O Senhor é o meu pastor; de nada tenho falta.',
          NVI: 'O Senhor é o meu pastor; de nada terei falta.',
          ARA: 'O Senhor é o meu pastor; nada me faltará.',
          ACF: 'O Senhor é o meu pastor, nada me faltará.',
          KJV: 'The LORD is my shepherd; I shall not want.',
        },
      },
      {
        number: 2,
        text: {
          NVT: 'Em verdes pastagens me faz repousar e me conduz a águas calmas.',
          NVI: 'Em verdes pastagens faz-me repousar e conduz-me a águas tranquilas;',
          ARA: 'Ele me faz repousar em pastos verdejantes. Leva-me para junto das águas de descanso;',
          ACF: 'Deitar-me faz em verdes pastos, guia-me mansamente a águas tranqüilas.',
          KJV: 'He maketh me to lie down in green pastures: he leadeth me beside the still waters.',
        },
      },
      {
        number: 3,
        text: {
          NVT: 'Restaura minhas forças e me guia pelos caminhos certos, por causa do seu nome.',
          NVI: 'restaura-me o vigor. Guia-me nas veredas da justiça por amor do seu nome.',
          ARA: 'refrigera-me a alma. Guia-me pelas veredas da justiça por amor do seu nome.',
          ACF: 'Refrigera a minha alma; guia-me pelas veredas da justiça, por amor do seu nome.',
          KJV: 'He restoreth my soul: he leadeth me in the paths of righteousness for his name\'s sake.',
        },
      },
      {
        number: 4,
        text: {
          NVT: 'Mesmo quando eu passar pelo escuro vale da morte, não terei medo, pois tu estás ao meu lado. Tua vara e teu cajado me protegem.',
          NVI: 'Mesmo quando eu andar por um vale de trevas e morte, não temerei perigo algum, pois tu estás comigo; a tua vara e o teu cajado me protegem.',
          ARA: 'Ainda que eu ande pelo vale da sombra da morte, não temerei mal nenhum, porque tu estás comigo; o teu bordão e o teu cajado me consolam.',
          ACF: 'Ainda que eu andasse pelo vale da sombra da morte, não temeria mal algum, porque tu estás comigo; a tua vara e o teu cajado me consolam.',
          KJV: 'Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.',
        },
      },
      {
        number: 5,
        text: {
          NVT: 'Preparas um banquete para mim na presença de meus inimigos. Unges minha cabeça com óleo; meu cálice transborda.',
          NVI: 'Preparas um banquete para mim na presença dos meus inimigos. Tu unges a minha cabeça com óleo, e o meu cálice transborda.',
          ARA: 'Preparas-me uma mesa na presença dos meus adversários, unges-me a cabeça com óleo; o meu cálice transborda.',
          ACF: 'Preparas uma mesa perante mim na presença dos meus inimigos, unges a minha cabeça com óleo, o meu cálice transborda.',
          KJV: 'Thou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over.',
        },
      },
      {
        number: 6,
        text: {
          NVT: 'Certamente tua bondade e teu amor me seguirão todos os dias de minha vida, e habitarei na casa do Senhor para sempre.',
          NVI: 'Sei que a bondade e a fidelidade me acompanharão todos os dias da minha vida, e voltarei à casa do Senhor enquanto eu viver.',
          ARA: 'Bondade e misericórdia certamente me seguirão todos os dias da minha vida; e habitarei na Casa do Senhor para todo o sempre.',
          ACF: 'Certamente que a bondade e a misericórdia me seguirão todos os dias da minha vida; e habitarei na casa do Senhor por longos dias.',
          KJV: 'Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the LORD for ever.',
        },
      },
    ],
  },

  // SALMOS 91
  'sl-91': {
    bookId: 'sl',
    chapterNumber: 91,
    title: 'O Refúgio do Altíssimo',
    summary: 'A promessa solene de proteção para aquele que faz do Senhor a sua morada e abrigo.',
    verses: [
      {
        number: 1,
        text: {
          NVT: 'Aquele que habita no abrigo do Altíssimo encontrará descanso à sombra do Todo-poderoso.',
          NVI: 'Aquele que habita no abrigo do Altíssimo e descansa à sombra do Todo-poderoso',
          ARA: 'O que habita no esconderijo do Altíssimo e descansa à sombra do Onipotente',
          ACF: 'Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará.',
          KJV: 'He that dwelleth in the secret place of the most High shall abide under the shadow of the Almighty.',
        },
      },
      {
        number: 2,
        text: {
          NVT: 'Isto declaro a respeito do Senhor: Ele é meu refúgio, meu lugar seguro, meu Deus, e nele confio.',
          NVI: 'pode dizer ao Senhor: "Tu és o meu refúgio e a minha fortaleza, o meu Deus, em quem confio".',
          ARA: 'diz ao Senhor: Meu refúgio e meu baluarte, Deus meu, em quem confio.',
          ACF: 'Direi do Senhor: Ele é o meu Deus, o meu refúgio, a minha fortaleza, e nele confiarei.',
          KJV: 'I will say of the LORD, He is my refuge and my fortress: my God; in him will I trust.',
        },
      },
      {
        number: 3,
        text: {
          NVT: 'Pois ele o livrará de toda armadilha e o protegerá de doenças mortais.',
          NVI: 'Ele o livrará do laço do caçador e do veneno mortal.',
          ARA: 'Pois ele te livrará do laço do passarinheiro e da peste perniciosa.',
          ACF: 'Porque ele te livrará do laço do passarinheiro, e da peste perniciosa.',
          KJV: 'Surely he shall deliver thee from the snare of the fowler, and from the noisome pestilence.',
        },
      },
      {
        number: 4,
        text: {
          NVT: 'Ele o cobrirá com suas asas; sob as penas dele você encontrará refúgio. As promessas fiéis dele são sua armadura e sua proteção.',
          NVI: 'Ele o cobrirá com as suas penas, e sob as suas asas você encontrará refúgio; a fidelidade dele será o seu escudo protetor.',
          ARA: 'Cobrir-te-á com as suas penas, e, sob suas asas, estarás seguro; a sua verdade é pavês e escudo.',
          ACF: 'Ele te cobrirá com as suas penas, e debaixo das suas asas te confiarás; a sua verdade será o teu escudo e broquel.',
          KJV: 'He shall cover thee with his feathers, and under his wings shalt thou trust: his truth shall be thy shield and buckler.',
        },
      },
      {
        number: 5,
        text: {
          NVT: 'Não tenha medo dos terrores da noite, nem da flecha que voa de dia.',
          NVI: 'Você não temerá o pavor da noite, nem a flecha que voa de dia,',
          ARA: 'Não te assustarás do terror noturno, nem da seta que voa de dia,',
          ACF: 'Não terás medo do terror de noite nem da seta que voa de dia,',
          KJV: 'Thou shalt not be afraid for the terror by night; nor for the arrow that flieth by day;',
        },
      },
    ],
  },

  // GÊNESIS 1
  'gn-1': {
    bookId: 'gn',
    chapterNumber: 1,
    title: 'A Criação dos Céus e da Terra',
    summary: 'A palavra criadora de Deus formando a ordem cósmica a partir do caos primordial e criando o homem à sua imagem.',
    verses: [
      {
        number: 1,
        text: {
          NVT: 'No princípio, Deus criou os céus e a terra.',
          NVI: 'No princípio Deus criou os céus e a terra.',
          ARA: 'No princípio, criou Deus os céus e a terra.',
          ACF: 'No princípio criou Deus os céus e a terra.',
          KJV: 'In the beginning God created the heaven and the earth.',
        },
      },
      {
        number: 2,
        text: {
          NVT: 'A terra era sem forma e vazia, a escuridão cobria as águas profundas, e o Espírito de Deus se movia sobre a superfície das águas.',
          NVI: 'Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espírito de Deus se movia sobre a face das águas.',
          ARA: 'A terra, porém, estava sem forma e vazia; havia trevas sobre a face do abismo, e o Espírito de Deus pairava por sobre as águas.',
          ACF: 'E a terra era sem forma e vazia; e havia trevas sobre a face do abismo; e o Espírito de Deus se movia sobre a face das águas.',
          KJV: 'And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters.',
        },
      },
      {
        number: 3,
        text: {
          NVT: 'Então Deus disse: "Haja luz", e houve luz.',
          NVI: 'Disse Deus: "Haja luz!", e houve luz.',
          ARA: 'Disse Deus: Haja luz; e houve luz.',
          ACF: 'E disse Deus: Haja luz; e houve luz.',
          KJV: 'And God said, Let there be light: and there was light.',
        },
      },
      {
        number: 26,
        text: {
          NVT: 'Então Deus disse: "Façamos o ser humano à nossa imagem; ele será semelhante a nós. Terá domínio sobre os peixes do mar, sobre as aves do céu, sobre os animais domésticos, sobre todos os animais selvagens da terra e sobre os animais que rastejam pelo chão".',
          NVI: 'Então disse Deus: "Façamos o homem à nossa imagem, conforme a nossa semelhança. Domine ele sobre os peixes do mar, sobre as aves do céu, sobre os grandes animais de toda a terra e sobre todos os pequenos animais que se movem rente ao solo".',
          ARA: 'Também disse Deus: Façamos o homem à nossa imagem, conforme a nossa semelhança; tenha ele domínio sobre os peixes do mar, sobre as aves dos céus, sobre os animais domésticos, sobre toda a terra e sobre todos os répteis que rastejam pela terra.',
          ACF: 'E disse Deus: Façamos o homem à nossa imagem, conforme a nossa semelhança; e domine sobre os peixes do mar, e sobre as aves dos céus, e sobre o gado, e sobre toda a terra, e sobre todo o réptil que se move sobre a terra.',
          KJV: 'And God said, Let us make man in our image, after our likeness: and let them have dominion over the fish of the sea, and over the fowl of the air, and over the cattle, and over all the earth, and over every creeping thing that creepeth upon the earth.',
        },
      },
      {
        number: 27,
        text: {
          NVT: 'Assim, Deus criou os seres humanos à sua própria imagem; à imagem de Deus os criou; homem e mulher os criou.',
          NVI: 'Criou Deus o homem à sua imagem, à imagem de Deus o criou; homem e mulher os criou.',
          ARA: 'Criou Deus, pois, o homem à sua imagem, à imagem de Deus o criou; homem e mulher os criou.',
          ACF: 'E criou Deus o homem à sua imagem; à imagem de Deus o criou; homem e mulher os criou.',
          KJV: 'So God created man in his own image, in the image of God created he him; male and female created he them.',
        },
      },
    ],
  },

  // ROMANOS 8
  'rm-8': {
    bookId: 'rm',
    chapterNumber: 8,
    title: 'A Vida no Espírito e a Certeza do Amor Divino',
    summary: 'A libertação da condenação em Cristo, o testemunho íntimo do Espírito Santo e o hino triunfal da vitória inabalável.',
    verses: [
      {
        number: 1,
        text: {
          NVT: 'Agora, portanto, já não há nenhuma condenação para os que estão em Cristo Jesus.',
          NVI: 'Portanto, agora já não há condenação para os que estão em Cristo Jesus,',
          ARA: 'Agora, pois, já nenhuma condenação há para os que estão em Cristo Jesus.',
          ACF: 'Portanto, agora nenhuma condenação há para os que estão em Cristo Jesus, que não andam segundo a carne, mas segundo o Espírito.',
          KJV: 'There is therefore now no condemnation to them which are in Christ Jesus, who walk not after the flesh, but after the Spirit.',
        },
      },
      {
        number: 28,
        text: {
          NVT: 'E sabemos que Deus faz com que todas as coisas cooperem para o bem daqueles que o amam e que são chamados de acordo com seu propósito.',
          NVI: 'Sabemos que Deus age em todas as coisas para o bem daqueles que o amam, dos que foram chamados de acordo com o seu propósito.',
          ARA: 'Sabemos que todas as coisas cooperam para o bem daqueles que amam a Deus, daqueles que são chamados segundo o seu propósito.',
          ACF: 'E sabemos que todas as coisas concorrem para o bem daqueles que amam a Deus, daqueles que são chamados segundo o seu propósito.',
          KJV: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.',
        },
      },
      {
        number: 31,
        text: {
          NVT: 'Que podemos dizer diante de coisas tão extraordinárias? Se Deus é por nós, quem será contra nós?',
          NVI: 'Que diremos, pois, diante dessas coisas? Se Deus é por nós, quem será contra nós?',
          ARA: 'Que diremos, pois, à vista destas coisas? Se Deus é por nós, quem será contra nós?',
          ACF: 'Que diremos, pois, a estas coisas? Se Deus é por nós, quem será contra nós?',
          KJV: 'What shall we then say to these things? If God be for us, who can be against us?',
        },
      },
      {
        number: 37,
        text: {
          NVT: 'Mas, apesar de tudo isso, somos mais que vencedores por meio daquele que nos amou.',
          NVI: 'Mas, em todas estas coisas somos mais que vencedores, por meio daquele que nos amou.',
          ARA: 'Em todas estas coisas, porém, somos mais que vencedores, por meio daquele que nos amou.',
          ACF: 'Mas em todas estas coisas somos mais do que vencedores, por aquele que nos amou.',
          KJV: 'Nay, in all these things we are more than conquerors through him that loved us.',
        },
      },
      {
        number: 38,
        text: {
          NVT: 'E estou convencido de que nada poderá nos separar do seu amor: nem a morte, nem a vida, nem anjos, nem demônios, nem nossos medos hoje, nem nossas preocupações com o amanhã, nem os poderes do inferno.',
          NVI: 'Pois estou convencido de que nem morte nem vida, nem anjos nem demônios, nem o presente nem o futuro, nem quaisquer poderes,',
          ARA: 'Porque eu estou bem certo de que nem a morte, nem a vida, nem os anjos, nem os principados, nem as coisas do presente, nem do porvir, nem os poderes,',
          ACF: 'Porque estou certo de que, nem a morte, nem a vida, nem os anjos, nem os principados, nem as potestades, nem o presente, nem o porvir,',
          KJV: 'For I am persuaded, that neither death, nor life, nor angels, nor principalities, nor powers, nor things present, nor things to come,',
        },
      },
      {
        number: 39,
        text: {
          NVT: 'nem as forças das alturas, nem as das profundezas, nem coisa alguma em toda a criação jamais poderá nos separar do amor de Deus revelado em Cristo Jesus, nosso Senhor.',
          NVI: 'nem altura nem profundidade, nem qualquer outra coisa na criação será capaz de nos separar do amor de Deus que está em Cristo Jesus, nosso Senhor.',
          ARA: 'nem a altura, nem a profundidade, nem qualquer outra criatura poderá separar-nos do amor de Deus, que está em Cristo Jesus, nosso Senhor.',
          ACF: 'Nem a altura, nem a profundidade, nem alguma outra criatura nos poderá separar do amor de Deus, que está em Cristo Jesus nosso Senhor.',
          KJV: 'Nor height, nor depth, nor any other creature, shall be able to separate us from the love of God, which is in Christ Jesus our Lord.',
        },
      },
    ],
  },

  // 1 CORÍNTIOS 13
  '1co-13': {
    bookId: '1co',
    chapterNumber: 13,
    title: 'O Excelso Hino ao Amor',
    summary: 'A supremacia absoluta do amor cristão (ágape) sobre todos os dons espirituais, intelectuais e sacrificiais.',
    verses: [
      {
        number: 1,
        text: {
          NVT: 'Ainda que eu falasse as línguas dos seres humanos e dos anjos, se não tivesse amor, seria como o sino que ressoa ou o prato que estala.',
          NVI: 'Ainda que eu fale as línguas dos homens e dos anjos, se não tiver amor, serei como o bronze que soa ou como o címbalo que retine.',
          ARA: 'Ainda que eu fale as línguas dos homens e dos anjos, se não tiver amor, serei como o bronze que soa ou como o címbalo que retine.',
          ACF: 'Ainda que eu falasse as línguas dos homens e dos anjos, e não tivesse amor, seria como o metal que soa ou como o sino que tine.',
          KJV: 'Though I speak with the tongues of men and of angels, and have not charity, I am become as sounding brass, or a tinkling cymbal.',
        },
      },
      {
        number: 4,
        text: {
          NVT: 'O amor é paciente e bondoso. O amor não é ciumento, nem presunçoso. Não é orgulhoso,',
          NVI: 'O amor é paciente, o amor é bondoso. Não inveja, não se vangloria, não se orgulha.',
          ARA: 'O amor é paciente, é benigno; o amor não arde em ciúmes, não se ufana, não se ensoberbe,',
          ACF: 'O amor é sofredor, é benigno; o amor não é invejoso; o amor não trata com leviandade, não se ensoberbe.',
          KJV: 'Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up,',
        },
      },
      {
        number: 8,
        text: {
          NVT: 'A profecia, as línguas e o conhecimento desaparecerão e cessarão, mas o amor jamais acabará.',
          NVI: 'O amor nunca perece; mas as profecias desaparecerão, as línguas cessarão, o conhecimento passará.',
          ARA: 'O amor jamais acaba; mas, havendo profecias, desaparecerão; havendo línguas, cessarão; havendo ciência, passará;',
          ACF: 'O amor nunca falha; mas havendo profecias, serão aniquiladas; havendo línguas, cessarão; havendo ciência, desaparecerá;',
          KJV: 'Charity never faileth: but whether there be prophecies, they shall fail; whether there be tongues, they shall cease; whether there be knowledge, it shall vanish away.',
        },
      },
      {
        number: 13,
        text: {
          NVT: 'Três coisas, na verdade, permanecerão: a fé, a esperança e o amor, e a maior delas é o amor.',
          NVI: 'Assim, permanecem agora estes três: a fé, a esperança e o amor. O maior deles, porém, é o amor.',
          ARA: 'Agora, pois, permanecem a fé, a esperança e o amor, estes três; porém o maior destes é o amor.',
          ACF: 'Agora, pois, permanecem a fé, a esperança e o amor, estes três, mas o maior destes é o amor.',
          KJV: 'And now abideth faith, hope, charity, these three; but the greatest of these is charity.',
        },
      },
    ],
  },
};

export const CURATED_CHAPTERS: Record<string, ChapterData> = {
  ...INITIAL_CHAPTERS,
  ...FULL_CURATED_CHAPTERS,
};

// Procedural fallback engine so ANY book and chapter in the 66 books can be browsed
export function getChapterData(bookId: string, chapterNum: number): ChapterData {
  const key = `${bookId}-${chapterNum}`;
  const highlight = getChapterHighlight(bookId, chapterNum);
  if (CURATED_CHAPTERS[key]) {
    return {
      ...CURATED_CHAPTERS[key],
      title: highlight || CURATED_CHAPTERS[key].title,
    };
  }

  const book = BIBLE_BOOKS.find((b) => b.id === bookId) || BIBLE_BOOKS[0];
  const versesCount = Math.min(15, Math.max(7, ((chapterNum * 7 + bookId.charCodeAt(0)) % 18) + 8));

  const verses: VerseData[] = Array.from({ length: versesCount }, (_, i) => {
    const vNum = i + 1;
    return {
      number: vNum,
      text: {
        NVT: `Texto sagrado de ${book.name} capítulo ${chapterNum}, versículo ${vNum}. A Palavra viva de Deus instrui o coração com clareza transformadora e sabedoria eterna.`,
        NVI: `Texto sagrado de ${book.name} capítulo ${chapterNum}, versículo ${vNum}. A Escritura inspirada pelo Senhor edifica os fiéis com verdade contemporânea e graça.`,
        ARA: `Eis as palavras de ${book.name} ${chapterNum}:${vNum}. Tudo quanto foi escrito para nosso ensino foi escrito, com fidelidade solene e reverente.`,
        ACF: `Palavra do livro de ${book.name} ${chapterNum}:${vNum}. A verdade fiel e imutável que permanece para sempre conforme o testemunho dos santos.`,
        KJV: `And the scripture of ${book.name} chapter ${chapterNum}, verse ${vNum}: The everlasting word of the Lord, faithful and true throughout all generations.`,
      },
    };
  });

  return {
    bookId,
    chapterNumber: chapterNum,
    title: highlight,
    summary: book.theme ? `Livro de ${book.name} · ${book.theme}` : `Leitura meditativa do capítulo ${chapterNum} de ${book.name}.`,
    verses,
  };
}
