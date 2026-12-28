# Impresos Robledo

Página con catálogo, configurador de cajas en 3D y pedidos por WhatsApp. No tiene backend ni pagos en línea.

**Stack:** Astro, React, TypeScript y Three.js.

## Empezar

Necesitas Node.js 22.23.4 o más nuevo de la versión 22 (`node -v` para revisar).

```bash
npm install
npm run dev      # http://localhost:4321
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local con recarga automática |
| `npm run check` | Revisa los tipos de TypeScript |
| `npm run build` | Genera la página final en `dist/` |
| `npm run preview` | Abre lo que hay en `dist/` |

## Dónde está cada cosa

| Quiero cambiar | Archivo |
|---|---|
| WhatsApp, Messenger, dirección, Facebook | `src/data/negocio.ts` |
| Productos, medidas y colores | `src/data/productos.ts` |
| Fotos | `public/img/` |
| Colores y estilos de la página | `src/styles/global.css` |
| Aviso de privacidad | `src/pages/aviso-de-privacidad.astro` |
| Seguridad | `astro.config.mjs` (qué puede cargar la página) y `public/_headers` |
| Preguntas frecuentes | `src/data/preguntas.ts` |
| Textos de portada, "Quiénes somos" y "Contacto" | `src/components/Portada.astro`, `QuienesSomos.astro`, `Contacto.astro` |
| Mensaje que llega por WhatsApp | `src/lib/whatsapp.ts` |
| Página de cada producto | `src/pages/producto/[id].astro`, `src/components/Galeria.tsx` |
| Menú, pie y tipografías | `src/layouts/Base.astro`, `src/components/Header.astro` |
| Formulario y vista 3D | `src/components/Configurador.tsx`, `Vista3D.tsx` |
| Cómo se arman las cajas en 3D | `src/lib/caja3d.ts` |
| Pedido compartido entre componentes | `src/lib/pedido.ts` |

## Productos y fotos

Todo está en `src/data/productos.ts`. Cada bloque `{ ... }` es un producto, y su página `/producto/su-id` se crea sola.

- **Agregar fotos a un producto:** guárdalas (cuadradas) en `public/img/` y escribe su nombre en `fotos`. La primera es la portada: `fotos: ['frente.jpg', 'abierta.jpg']`.
- **Agregar un producto:** copia un bloque y cambia `id`, `nombre`, `descripcion`, `fotos` y medidas.
- **Cambiar el orden:** mueve el bloque completo.
- **Esconderlo sin borrarlo:** `visible: false`.
- **Modelo 3D:** elige una `forma` de la lista que está al inicio del archivo. Si ninguna se parece, usa `sin3d: true` y solo se verán las fotos. Una forma nueva se programa en `construir()`, dentro de `src/lib/caja3d.ts`.

## Subir a Cloudflare Pages

1. Sube el proyecto a GitHub.
2. En Cloudflare crea un proyecto de Pages y conecta el repositorio.
3. Comando de build: `npm run build`. Carpeta de salida: `dist`.
4. Con el dominio final, cambia `site` en `astro.config.mjs`.

## Pendientes antes de publicar

- [ ] Nombre del responsable en `src/data/negocio.ts` y revisión del aviso de privacidad
- [ ] Código postal y confirmar el punto del mapa
- [ ] Logo original y fotos grandes de: suaje, caja a color, impresa por dentro, impresa por fuera y bolsa impresa
- [ ] Confirmar nombres, medidas y colores del catálogo
- [ ] Permiso para mostrar los empaques de la marca Thoro
- [ ] Probar la vista 3D en un celular real
