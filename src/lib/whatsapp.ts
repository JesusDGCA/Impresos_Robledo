import { negocio } from '../data/negocio';
import { buscarColor, buscarProducto } from '../data/productos';
import type { Renglon } from './pedido';

export const enlaceWhatsApp = (texto: string) =>
  `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(texto)}`;

export const detalle = (r: Omit<Renglon, 'id'>) =>
  `${r.largo} x ${r.ancho} x ${r.alto} cm, ${buscarColor(r.color)?.nombre.toLowerCase()}${r.marca ? `, impreso: ${r.marca}` : ''}`;

export function mensajePedido(renglones: Renglon[], cliente: string, ciudad: string, notas: string) {
  return [
    `Hola${cliente ? `, soy ${cliente}` : ''}. Quiero hacer este pedido:`,
    ...(ciudad ? [`Ciudad: ${ciudad}`] : []),
    '',
    ...renglones.map((r, i) => `${i + 1}. ${buscarProducto(r.producto)?.nombre}, ${r.piezas} piezas\n   ${detalle(r)}`),
    ...(notas ? ['', `Notas: ${notas}`] : []),
    '',
    '¿Me confirman precio, entrega y forma de pago?',
  ].join('\n');
}
