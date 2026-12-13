/**
 * Utilitário leve e seguro para feedback tátil (vibração curta ao tocar).
 * Funciona silenciosamente sem erros em navegadores ou dispositivos sem suporte.
 */

const HAPTICS_STORAGE_KEY = 'mana_haptics_enabled';

export function isHapticsEnabled(): boolean {
  try {
    const raw = localStorage.getItem(HAPTICS_STORAGE_KEY);
    if (raw === 'false') return false;
  } catch {
    // Ignore storage access errors
  }
  return true;
}

export function setHapticsEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(HAPTICS_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage access errors
  }
}

function triggerVibrate(pattern: number | number[]): void {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (!isHapticsEnabled()) return;

  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Dispositivos que bloqueiam vibrate sem interação prévia ou sem suporte
  }
}

/** Toque ultra-leve (8ms) para botões, abas, seletores e toque em versículos */
export function hapticTap(): void {
  triggerVibrate(8);
}

/** Toque suave (12ms) para abertura de painéis, destaques e ações */
export function hapticSoft(): void {
  triggerVibrate(12);
}

/** Pulso duplo discreto para mudança de capítulo ou favoritar */
export function hapticChapter(): void {
  triggerVibrate([8, 28, 12]);
}

/** Confirmação delicada para salvar anotação ou compartilhar imagem */
export function hapticSuccess(): void {
  triggerVibrate([10, 32, 16]);
}
