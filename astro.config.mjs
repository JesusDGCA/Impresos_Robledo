import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  // Cámbialo por el dominio final cuando lo compren
  site: 'https://elaborate-pika-2c90e3.netlify.app/',
  integrations: [react()],
  // Lista de lo único que la página puede cargar. Si agregas un servicio externo (video, mapa,
  // estadísticas, pagos) y no aparece, añade aquí su dominio. Se aplica en build, no en "npm run dev".
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob:",
        "font-src 'self' https://fonts.gstatic.com",
        "connect-src 'self'",
        "frame-src https://www.google.com https://maps.google.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      styleDirective: {
        resources: [
          { resource: "'self'", kind: 'element' },
          { resource: 'https://fonts.googleapis.com', kind: 'element' },
          { resource: "'unsafe-inline'", kind: 'attribute' }, // muestras de color del configurador
        ],
      },
    },
  },
});
