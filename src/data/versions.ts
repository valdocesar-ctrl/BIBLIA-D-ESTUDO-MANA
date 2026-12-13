import { BibleVersion, VersionInfo, VerseData } from '../types';

export const BIBLE_VERSIONS: Record<BibleVersion, VersionInfo> = {
  NVT: {
    id: 'NVT',
    name: 'NVT',
    fullName: 'Nova Versão Transformadora',
    description: 'Versão oficial da Bíblia de Estudo Filament no Brasil. Alia clareza extraordinária e fidelidade rigorosa aos manuscritos originais.',
    badge: 'Padrão Filament',
    characteristics: 'Equivalência Dinâmica Clara • Vocabulário Natural • Fidelidade aos Manuscritos',
  },
  NVI: {
    id: 'NVI',
    name: 'NVI',
    fullName: 'Nova Versão Internacional',
    description: 'Tradução contemporânea amplamente utilizada no mundo de língua portuguesa por sua elegância e fluidez de leitura.',
    badge: 'Contemporânea',
    characteristics: 'Equivalência Funcional • Equilíbrio Exegético • Linguagem Acessível',
  },
  ARA: {
    id: 'ARA',
    name: 'ARA',
    fullName: 'Almeida Revista e Atualizada',
    description: 'A clássica e reverente tradução de João Ferreira de Almeida revisada pela Sociedade Bíblica do Brasil (SBB), padrão acadêmico e eclesiástico tradicional.',
    badge: 'Clássica Reverente',
    characteristics: 'Equivalência Formal Rigorosa • Solenidade Litúrgica • Vocabulário Tradicional',
  },
  ARC: {
    id: 'ARC',
    name: 'ARC',
    fullName: 'Almeida Revista e Corrigida',
    description: 'A mais tradicional e amada tradução em língua portuguesa, de domínio público, preservando a nobreza e sonoridade poética de Almeida.',
    badge: 'Domínio Público Clássica',
    characteristics: 'Tradição Histórica de Almeida • Nobreza Poética • Domínio Público',
  },
  ACF: {
    id: 'ACF',
    name: 'ACF',
    fullName: 'Almeida Corrigida Fiel',
    description: 'Baseada estritamente no Textus Receptus (Novo Testamento) e Texto Massorético (Antigo Testamento), preservando a máxima tradição reformada.',
    badge: 'Textus Receptus',
    characteristics: 'Máxima Equivalência Formal • Fidelidade Textual Clássica • Solenidade',
  },
  KJV: {
    id: 'KJV',
    name: 'KJV',
    fullName: 'King James Version',
    description: 'A mais influente tradução bíblica da língua inglesa (1611), marco da literatura e referência mundial de estudo comparativo.',
    badge: 'Histórica Global',
    characteristics: 'Linguagem Majestosa • Padrão Histórico Internacional • Comparativo Essencial',
  },
  GEN: {
    id: 'GEN',
    name: 'GEN',
    fullName: 'Bíblia de Estudo de Genebra',
    description: 'Tradição reformada clássica de Genebra com comentários de estudo capítulo a capítulo e notas expositivas integradas diretamente ao texto bíblico (base textual ARA).',
    badge: 'Com Comentários',
    characteristics: 'Comentários Reformados Integrados • Argumento dos Capítulos • Base Textual ARA',
  },
  NAA: {
    id: 'NAA',
    name: 'NAA',
    fullName: 'Nova Almeida Atualizada',
    description: 'Revisão contemporânea da clássica Almeida pela SBB (2017), unindo fidelidade formal e fluidez atual. Base textual de leitura apoiada na ARA até integração de licença SBB.',
    badge: 'Almeida Contemporânea',
    characteristics: 'Clareza Atualizada • Herança Almeida • Base Textual ARA (Fallback)',
  },
};

export const VERSION_KEYS: BibleVersion[] = ['NVT', 'NVI', 'ARA', 'ARC', 'ACF', 'KJV', 'GEN', 'NAA'];

export function resolveVerseText(
  textMap: VerseData['text'] | Partial<Record<BibleVersion, string>> | undefined,
  version: BibleVersion
): string {
  if (!textMap) return '';
  const direct = textMap[version];
  if (direct && direct.trim().length > 0) return direct;
  if (version === 'ARC') {
    return (
      textMap.ACF ||
      textMap.ARA ||
      textMap.NVT ||
      textMap.NVI ||
      textMap.KJV ||
      ''
    );
  }
  if (version === 'GEN' || version === 'NAA') {
    return (
      textMap.ARA ||
      textMap.ACF ||
      textMap.NVT ||
      textMap.NVI ||
      textMap.KJV ||
      ''
    );
  }
  return (
    textMap.NVT ||
    textMap.ARA ||
    textMap.ACF ||
    textMap.NVI ||
    textMap.KJV ||
    ''
  );
}

