import { demo } from './demo';

// PREGUNTAS FRECUENTES: para agregar una, copia un bloque y cambia los textos.
const reales = [
  { p: '¿Cómo hago un pedido?', r: 'Elige un producto del catálogo, pon tus medidas, color y número de piezas, y agrégalo al pedido. Al terminar nos lo mandas completo por WhatsApp.' },
  { p: '¿Me atiende una persona?', r: 'Sí. Tu pedido llega a un chat de WhatsApp y ahí hablas directo con nosotros para afinar cualquier detalle antes de empezar.' },
  { p: '¿Hacen cajas a la medida?', r: 'Sí. Escribe el largo, ancho y alto en centímetros y verás la proporción de tu caja en 3D.' },
  { p: '¿Pueden imprimir mi logo?', r: 'Sí, en cajas y bolsas, por fuera o por dentro. Si ya tienes tu diseño, mándalo junto con tu solicitud.' },
  { p: '¿Cuánto cuesta?', r: 'Cada pedido se cotiza según el producto, las medidas, la impresión y las piezas. Te confirmamos el precio por mensaje antes de empezar.' },
  { p: '¿Cómo se paga?', r: 'En la página no se cobra nada. En León normalmente se paga en efectivo y, si eres de otra ciudad, por transferencia. Lo acordamos contigo por WhatsApp.' },
  { p: '¿Cuándo me lo entregan?', r: 'La fecha y la forma de entrega se acuerdan contigo al confirmar el pedido. Si tienes una fecha límite, escríbela en las notas.' },
  { p: 'No sé qué empaque necesito, ¿me ayudan?', r: 'Claro. Dinos qué producto es, cuánto mide y cuántas piezas necesitas, y te sugerimos una opción.' },
];

const plantilla = [1, 2, 3, 4].map((n) => ({ p: `Pregunta frecuente ${n}`, r: 'Aquí va la respuesta. Este texto es de ejemplo y se cambia por la información del negocio.' }));

export const preguntas = demo ? plantilla : reales;
