import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// SVG do ícone Maná: grão/pãozinho dourado reluzente sobre fundo azul-marinho profundo (#0D1522)
// com raios sutis de luz celestial e partículas douradas do deserto
const iconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <!-- Fundo Azul-Marinho Profundo com gradiente radial -->
    <radialGradient id="bgGrad" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#18253A" />
      <stop offset="60%" stop-color="#0D1522" />
      <stop offset="100%" stop-color="#080C14" />
    </radialGradient>

    <!-- Brilho celestial superior -->
    <radialGradient id="celestialGlow" cx="50%" cy="28%" r="45%">
      <stop offset="0%" stop-color="#FCD34D" stop-opacity="0.35" />
      <stop offset="50%" stop-color="#F59E0B" stop-opacity="0.12" />
      <stop offset="100%" stop-color="#F59E0B" stop-opacity="0" />
    </radialGradient>

    <!-- Gradiente Dourado Nobre do Maná -->
    <linearGradient id="mannaGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFBEB" />
      <stop offset="25%" stop-color="#FDE68A" />
      <stop offset="65%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#B45309" />
    </linearGradient>

    <!-- Sombra suave do grão -->
    <radialGradient id="mannaShadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.5" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>

    <!-- Brilho da estrela / luz celestial -->
    <linearGradient id="sparkleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#FDE68A" />
    </linearGradient>
  </defs>

  <!-- Fundo -->
  <rect width="512" height="512" rx="112" fill="url(#bgGrad)" />

  <!-- Luz celestial difusa -->
  <circle cx="256" cy="240" r="200" fill="url(#celestialGlow)" />

  <!-- Feixes de luz suaves descendo do alto -->
  <path d="M 256 70 L 220 230 L 292 230 Z" fill="#FDE68A" fill-opacity="0.08" />
  <path d="M 256 60 L 170 240 L 342 240 Z" fill="#FDE68A" fill-opacity="0.04" />

  <!-- Sombra de base do grão de maná -->
  <ellipse cx="256" cy="345" rx="130" ry="24" fill="url(#mannaShadow)" />

  <!-- Grão / Pãozinho de Maná do Deserto -->
  <!-- Formato orgânico, suave, arredondado e acolhedor -->
  <g transform="translate(256, 252)">
    <!-- Corpo principal do Maná -->
    <path d="M -115 15 
             C -115 -55, -60 -105, 0 -105 
             C 60 -105, 115 -55, 115 15 
             C 115 65, 65 92, 0 92 
             C -65 92, -115 65, -115 15 Z" 
          fill="url(#mannaGold)" 
          filter="drop-shadow(0 12px 24px rgba(0,0,0,0.45))" />

    <!-- Incisão sutil e artesanal de pão / trigo no topo -->
    <path d="M -50 -10 C -20 -35, 20 -35, 50 -10" 
          stroke="#92400E" 
          stroke-width="5" 
          stroke-linecap="round" 
          stroke-opacity="0.4" 
          fill="none" />
    <path d="M -30 25 C -10 12, 10 12, 30 25" 
          stroke="#92400E" 
          stroke-width="4" 
          stroke-linecap="round" 
          stroke-opacity="0.3" 
          fill="none" />

    <!-- Brilho especular suave no topo do grão -->
    <ellipse cx="-25" cy="-55" rx="50" ry="24" transform="rotate(-15 -25 -55)" fill="#FFFFFF" fill-opacity="0.45" />
    <ellipse cx="-20" cy="-58" rx="28" ry="12" transform="rotate(-15 -20 -58)" fill="#FFFFFF" fill-opacity="0.75" />

    <!-- Pequenas gotas de orvalho / grãos de orvalho reluzentes que acompanhavam o maná -->
    <circle cx="95" cy="-35" r="7" fill="#FDE68A" fill-opacity="0.8" />
    <circle cx="-90" cy="35" r="5" fill="#FDE68A" fill-opacity="0.7" />
    <circle cx="80" cy="50" r="4.5" fill="#FDE68A" fill-opacity="0.7" />

    <!-- Estrela / Brilho de Luz Divina irradiando no canto superior direito do maná -->
    <g transform="translate(68, -80)">
      <!-- Raios da cruz de luz -->
      <path d="M 0 -38 Q 0 0 38 0 Q 0 0 0 38 Q 0 0 -38 0 Q 0 0 0 -38 Z" fill="url(#sparkleGrad)" filter="drop-shadow(0 0 10px #F59E0B)" />
      <!-- Centro brilhante -->
      <circle cx="0" cy="0" r="7" fill="#FFFFFF" />
      <circle cx="0" cy="0" r="14" fill="#FDE68A" fill-opacity="0.4" />
    </g>

    <!-- Segundo brilho menor à esquerda -->
    <g transform="translate(-75, -50)">
      <path d="M 0 -18 Q 0 0 18 0 Q 0 0 0 18 Q 0 0 -18 0 Q 0 0 0 -18 Z" fill="#FFFFFF" fill-opacity="0.8" />
      <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
    </g>
  </g>
</svg>
`.trim();

// Versão Maskable (com 15% de margem segura para corte circular/squircle do Android)
const maskableSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <radialGradient id="mBg" cx="50%" cy="45%" r="65%">
      <stop offset="0%" stop-color="#18253A" />
      <stop offset="60%" stop-color="#0D1522" />
      <stop offset="100%" stop-color="#080C14" />
    </radialGradient>
    <radialGradient id="mCelestialGlow" cx="50%" cy="32%" r="40%">
      <stop offset="0%" stop-color="#FCD34D" stop-opacity="0.32" />
      <stop offset="50%" stop-color="#F59E0B" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#F59E0B" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="mMannaGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFBEB" />
      <stop offset="25%" stop-color="#FDE68A" />
      <stop offset="65%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#B45309" />
    </linearGradient>
    <radialGradient id="mMannaShadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="mSparkleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#FDE68A" />
    </linearGradient>
  </defs>

  <!-- Fundo contínuo até a borda (full bleed) -->
  <rect width="512" height="512" fill="url(#mBg)" />

  <!-- Luz celestial difusa -->
  <circle cx="256" cy="256" r="160" fill="url(#mCelestialGlow)" />

  <!-- Feixes de luz -->
  <path d="M 256 120 L 225 240 L 287 240 Z" fill="#FDE68A" fill-opacity="0.08" />

  <!-- Sombra de base -->
  <ellipse cx="256" cy="330" rx="100" ry="18" fill="url(#mMannaShadow)" />

  <!-- Maná em escala 78% para ficar 100% dentro da zona segura (safe-zone de 80%) -->
  <g transform="translate(256, 256) scale(0.78)">
    <path d="M -115 15 
             C -115 -55, -60 -105, 0 -105 
             C 60 -105, 115 -55, 115 15 
             C 115 65, 65 92, 0 92 
             C -65 92, -115 65, -115 15 Z" 
          fill="url(#mMannaGold)" 
          filter="drop-shadow(0 10px 20px rgba(0,0,0,0.45))" />

    <path d="M -50 -10 C -20 -35, 20 -35, 50 -10" 
          stroke="#92400E" 
          stroke-width="5" 
          stroke-linecap="round" 
          stroke-opacity="0.4" 
          fill="none" />
    <path d="M -30 25 C -10 12, 10 12, 30 25" 
          stroke="#92400E" 
          stroke-width="4" 
          stroke-linecap="round" 
          stroke-opacity="0.3" 
          fill="none" />

    <ellipse cx="-25" cy="-55" rx="50" ry="24" transform="rotate(-15 -25 -55)" fill="#FFFFFF" fill-opacity="0.45" />
    <ellipse cx="-20" cy="-58" rx="28" ry="12" transform="rotate(-15 -20 -58)" fill="#FFFFFF" fill-opacity="0.75" />

    <circle cx="95" cy="-35" r="7" fill="#FDE68A" fill-opacity="0.8" />
    <circle cx="-90" cy="35" r="5" fill="#FDE68A" fill-opacity="0.7" />

    <g transform="translate(68, -80)">
      <path d="M 0 -38 Q 0 0 38 0 Q 0 0 0 38 Q 0 0 -38 0 Q 0 0 0 -38 Z" fill="url(#mSparkleGrad)" filter="drop-shadow(0 0 8px #F59E0B)" />
      <circle cx="0" cy="0" r="7" fill="#FFFFFF" />
      <circle cx="0" cy="0" r="14" fill="#FDE68A" fill-opacity="0.4" />
    </g>

    <g transform="translate(-75, -50)">
      <path d="M 0 -18 Q 0 0 18 0 Q 0 0 0 18 Q 0 0 -18 0 Q 0 0 0 -18 Z" fill="#FFFFFF" fill-opacity="0.8" />
      <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
    </g>
  </g>
</svg>
`.trim();

async function run() {
  fs.writeFileSync(path.join(publicDir, 'icon.svg'), iconSvg);
  console.log('Saved public/icon.svg');

  // Gerar PNGs usando Sharp
  const standardBuffer = Buffer.from(iconSvg);
  const maskableBuffer = Buffer.from(maskableSvg);

  await sharp(standardBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-512x512.png'));
  console.log('Saved public/pwa-512x512.png');

  await sharp(standardBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'pwa-192x192.png'));
  console.log('Saved public/pwa-192x192.png');

  await sharp(maskableBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-maskable-512x512.png'));
  console.log('Saved public/pwa-maskable-512x512.png');

  await sharp(standardBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));
  console.log('Saved public/apple-touch-icon.png');

  await sharp(standardBuffer)
    .resize(64, 64)
    .png()
    .toFile(path.join(publicDir, 'favicon.png'));
  console.log('Saved public/favicon.png');

  // Copiar também para bible-logo.jpg para manter retrocompatibilidade se algo carregar
  await sharp(standardBuffer)
    .resize(256, 256)
    .jpeg({ quality: 95 })
    .toFile(path.join(publicDir, 'bible-logo.jpg'));
  console.log('Updated public/bible-logo.jpg');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
