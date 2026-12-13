export interface HeaderColorPreset {
  id: string;
  name: string;
  hex: string;
  category: 'Escuro & Noturno' | 'Nobre & Bíblico' | 'Tons da Terra' | 'Claro & Suave';
}

export const HEADER_COLOR_PRESETS: HeaderColorPreset[] = [
  // Escuro & Noturno
  { id: 'stone-dark', name: 'Grafite Clássico', hex: '#1c1917', category: 'Escuro & Noturno' },
  { id: 'pure-black', name: 'Preto Ônix Puro', hex: '#09090b', category: 'Escuro & Noturno' },
  { id: 'slate-navy', name: 'Azul Noturno', hex: '#0f172a', category: 'Escuro & Noturno' },
  { id: 'zinc-charcoal', name: 'Cinza Carvão', hex: '#27272a', category: 'Escuro & Noturno' },

  // Nobre & Bíblico
  { id: 'royal-navy', name: 'Azul Real', hex: '#1e3a8a', category: 'Nobre & Bíblico' },
  { id: 'imperial-wine', name: 'Vinho Carmim', hex: '#450a0a', category: 'Nobre & Bíblico' },
  { id: 'ruby-rose', name: 'Bordô & Rubi', hex: '#881337', category: 'Nobre & Bíblico' },
  { id: 'royal-purple', name: 'Púrpura Imperial', hex: '#3b0764', category: 'Nobre & Bíblico' },
  { id: 'emerald-green', name: 'Verde Esmeralda', hex: '#064e3b', category: 'Nobre & Bíblico' },
  { id: 'deep-indigo', name: 'Violeta Índigo', hex: '#312e81', category: 'Nobre & Bíblico' },

  // Tons da Terra & Quentes
  { id: 'golden-amber', name: 'Âmbar Ouro Real', hex: '#78350f', category: 'Tons da Terra' },
  { id: 'saddle-leather', name: 'Couro & Café Sépia', hex: '#38220f', category: 'Tons da Terra' },
  { id: 'forest-olive', name: 'Verde Oliva', hex: '#14532d', category: 'Tons da Terra' },
  { id: 'deep-teal', name: 'Azul Petróleo', hex: '#134e4a', category: 'Tons da Terra' },
  { id: 'warm-terracotta', name: 'Terracota', hex: '#7c2d12', category: 'Tons da Terra' },
  { id: 'deep-plum', name: 'Ameixa Escura', hex: '#701a75', category: 'Tons da Terra' },

  // Claro & Suave
  { id: 'clean-white', name: 'Branco Neve', hex: '#ffffff', category: 'Claro & Suave' },
  { id: 'warm-ivory', name: 'Marfim & Pérola', hex: '#f6efe1', category: 'Claro & Suave' },
  { id: 'soft-slate', name: 'Cinza Gelo', hex: '#f1f5f9', category: 'Claro & Suave' },
  { id: 'soft-sky', name: 'Azul Céu Claro', hex: '#e0f2fe', category: 'Claro & Suave' },
  { id: 'soft-mint', name: 'Menta Suave', hex: '#dcfce7', category: 'Claro & Suave' },
  { id: 'soft-lavender', name: 'Lavanda Clara', hex: '#f3e8ff', category: 'Claro & Suave' },
];

/**
 * Calculates whether a color is light so header text & buttons can automatically
 * adapt to dark or light contrast.
 */
export function isLightColor(colorStr?: string): boolean {
  if (!colorStr) return false;
  let hex = colorStr.trim().replace('#', '');
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  }
  if (hex.length < 6) return false;

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  if (isNaN(r) || isNaN(g) || isNaN(b)) return false;

  // Standard perceived luminance calculation
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55;
}
