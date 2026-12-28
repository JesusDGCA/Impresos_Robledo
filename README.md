# Impresos Robledo

Página web de Impresos Robledo, fabricante de cajas y bolsas impresas en León, Guanajuato. El cliente ve el catálogo, arma su caja en 3D y manda el pedido por WhatsApp, donde una persona le confirma precio, entrega y forma de pago.

**Demostración:** https://elaborate-pika-2c90e3.netlify.app/

- Catálogo con una página por producto: fotos, vista 3D, medidas, colores y piezas
- Lista de pedido que se convierte en un mensaje de WhatsApp
- Quiénes somos, preguntas frecuentes, contacto con mapa y aviso de privacidad
- Sin servidor, base de datos ni pagos en línea

**Hecha con:** Astro, React, TypeScript, Three.js y Nano Stores.

## Empezar

Necesitas Node.js 22.23.4 o más nuevo de la versión 22 (`node -v` para revisar).

```bash
npm install
npm run dev      # http://localhost:4321
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local con recarga automática |
| `npm run dev -- --host` | Igual, y se puede abrir desde un celular en el mismo Wi-Fi (dirección "Network") |
| `npm run check` | Revisa los tipos de TypeScript |
| `npm run build` | Genera la página final en `dist/` |
| `npm run preview` | Abre lo que hay en `dist/` |

## Dónde está cada cosa

| Quiero cambiar | Archivo |
|---|---|
| Versión básica o completa | `src/data/demo.ts` |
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

## Versión básica y versión completa

Se cambia en `src/data/demo.ts`:

| | `demo = true` (básica) | `demo = false` (completa) |
|---|---|---|
| Productos | Solo los de `productosDemo` | Todos los visibles |
| WhatsApp, Messenger y mapa | No aparecen | Activos, con los datos reales |
| Textos y datos de contacto | De plantilla | Los del negocio |
| Google | Le pide no mostrarla | Puede mostrarla |

Los textos de plantilla están junto a los reales, en `negocio.ts`, `preguntas.ts` y los componentes. **Antes de entregar la página, cambia a `demo = false`.**

## Productos y fotos

Todo está en `src/data/productos.ts`. Cada bloque `{ ... }` es un producto, y su página `/producto/su-id` se crea sola.

- **Agregar fotos a un producto:** guárdalas (cuadradas) en `public/img/` y escribe su nombre en `fotos`. La primera es la portada: `fotos: ['frente.jpg', 'abierta.jpg']`.
- **Agregar un producto:** copia un bloque y cambia `id`, `nombre`, `descripcion`, `fotos` y medidas.
- **Cambiar el orden:** mueve el bloque completo.
- **Esconderlo sin borrarlo:** `visible: false`.
- **Modelo 3D:** elige una `forma` de la lista que está al inicio del archivo. Si ninguna se parece, usa `sin3d: true` y solo se verán las fotos. Una forma nueva se programa en `construir()`, dentro de `src/lib/caja3d.ts`.

## Publicar

El sitio está en Netlify, conectado al repositorio de GitHub. Cada `git push` a `main` lo vuelve a publicar:

```bash
git add .
git commit -m "Describe el cambio"
git push
```

Configuración en Netlify: comando `npm run build`, carpeta `dist`. La versión de Node sale de `.nvmrc`. Los mismos datos sirven para Cloudflare Pages.

Si cambia la dirección o se compra un dominio, actualiza `site` en `astro.config.mjs` y el enlace al inicio de este archivo.

## Pendientes antes de entregar

- [ ] Cambiar a `demo = false`
- [ ] Nombre del responsable en `src/data/negocio.ts` y revisión del aviso de privacidad
- [ ] Código postal y confirmar el punto del mapa
- [ ] Logo original y fotos grandes de: suaje, caja a color, impresa por dentro, impresa por fuera y bolsa impresa
- [ ] Confirmar nombres, medidas y colores del catálogo
- [ ] Permiso para mostrar los empaques de la marca Thoro
- [ ] Hacer un pedido de prueba por WhatsApp y probar el botón de Messenger
- [ ] Dominio propio, a nombre del negocio
