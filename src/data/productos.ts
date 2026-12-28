// CATÁLOGO. Cada producto tiene su propia página en /producto/su-id, que se crea sola.
//
// Agregar un producto:  copia un bloque { ... }, cámbiale el id (sin espacios ni acentos) y los datos.
// Agregar fotos:        guárdalas en public/img/ y escribe su nombre en "fotos". La primera es la portada.
// Cambiar el orden:     mueve el bloque completo.
// Ocultar un producto:  agrega  visible: false
// Sin modelo 3D:        agrega  sin3d: true

import { demo, productosDemo } from './demo';

/** Modelo 3D que se usa para dibujar el producto */
export type Forma =
  | 'caja'      // tapa con bisagra atrás
  | 'suaje'     // igual, con ranura al frente
  | 'dentro'    // igual, con el texto impreso por dentro
  | 'pizza'     // esquinas del frente recortadas
  | 'tapa'      // tapa suelta
  | 'sombrero'  // octagonal, con asa y soporte interior
  | 'maletin'   // asa y puerta al frente
  | 'portafolio' // delgada, asa de cordón, el frente se abate
  | 'lonchera'  // techo a dos aguas con asa troquelada
  | 'ventana'   // frente inclinado con ventana
  | 'cajon'     // charola que se desliza en una funda
  | 'bolsa';

/** Formas que no se abren en 3D */
export const noSeAbren: Forma[] = ['bolsa', 'ventana'];

export interface Color { id: string; nombre: string; hex: string; tinta: string }

export const colores: Color[] = [
  { id: 'natural', nombre: 'Natural', hex: '#c99a68', tinta: '#4a2f18' },
  { id: 'blanco', nombre: 'Blanco', hex: '#f4efe8', tinta: '#231a15' },
  { id: 'negro', nombre: 'Negro', hex: '#2b2726', tinta: '#ffffff' },
  { id: 'azul', nombre: 'Azul', hex: '#2238a8', tinta: '#ffffff' },
  { id: 'rojo', nombre: 'Rojo', hex: '#c4212b', tinta: '#ffffff' },
  { id: 'cafe', nombre: 'Café', hex: '#5b2c1f', tinta: '#f0d9b0' },
  { id: 'naranja', nombre: 'Naranja', hex: '#cf5220', tinta: '#ffffff' },
  { id: 'verde', nombre: 'Verde', hex: '#7f8b4a', tinta: '#ffffff' },
];

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  /** Archivos de public/img/. La primera es la portada. */
  fotos: string[];
  forma: Forma;
  /** Medidas iniciales en cm */
  largo: number; ancho: number; alto: number;
  /** id del color con el que aparece primero */
  color?: string;
  /** Color de los costados y el asa en bolsas, o del asa en el portafolio */
  acento?: string;
  /** Se muestra abierta al elegirla */
  abierta?: boolean;
  /** Aparece en el filtro "Impresos" del catálogo */
  impreso?: boolean;
  /** Aparece en el filtro "Sombreros" */
  sombrero?: boolean;
  /** No hay modelo 3D parecido: solo se muestran las fotos */
  sin3d?: boolean;
  visible?: boolean;
}

const todos: Producto[] = [
  {
    id: 'autoarmable',
    nombre: 'Caja autoarmable',
    descripcion: 'Tapa integrada, para envíos y regalos',
    fotos: ['autoarmable.jpg'],
    forma: 'caja', largo: 30, ancho: 22, alto: 14,
  },
  {
    id: 'con-tapa',
    nombre: 'Caja con tapa',
    descripcion: 'Base y tapa, tipo zapato',
    fotos: ['tapa.jpg'],
    forma: 'tapa', largo: 33, ancho: 20, alto: 12,
  },
  {
    id: 'plegadiza',
    nombre: 'Caja plegadiza',
    descripcion: 'Vertical, cierra por arriba',
    fotos: ['plegadiza.jpg'],
    forma: 'caja', largo: 12, ancho: 10, alto: 28,
  },
  {
    id: 'lonchera',
    nombre: 'Caja con asa',
    descripcion: 'Tipo lonchera, con asa del mismo cartón',
    fotos: ['lonchera.jpg'],
    forma: 'lonchera', largo: 24, ancho: 16, alto: 14, // alto del cuerpo, sin el asa
  },
  {
    id: 'estampada',
    nombre: 'Caja estampada',
    descripcion: 'Autoarmable, con diseño a todo color',
    fotos: ['estampada.jpg'],
    forma: 'caja', largo: 25, ancho: 20, alto: 10,
    color: 'blanco', impreso: true,
  },
  {
    id: 'regalo',
    nombre: 'Caja de regalo',
    descripcion: 'Con tapa y mensaje impreso',
    fotos: ['regalo.jpg'],
    forma: 'tapa', largo: 15, ancho: 15, alto: 15,
    color: 'negro', impreso: true,
  },
  {
    id: 'cajon',
    nombre: 'Caja tipo cajón',
    descripcion: 'Charola que se desliza dentro de su funda',
    fotos: ['cajon.jpg'],
    forma: 'cajon', largo: 25, ancho: 12, alto: 8,
    color: 'verde',
  },
  {
    id: 'ventana',
    nombre: 'Caja con ventana',
    descripcion: 'Deja ver el producto sin abrirla',
    fotos: ['ventana.jpg'],
    forma: 'ventana', largo: 30, ancho: 25, alto: 20,
    color: 'negro',
  },
  {
    id: 'sombrero',
    nombre: 'Caja octagonal para sombrero',
    descripcion: 'Con asa para llevarla y soporte interior que cuida el ala',
    fotos: ['sombrero-asa.jpg', 'sombrero.jpg', 'sombreros-linea.jpg'],
    forma: 'sombrero', largo: 40, ancho: 36, alto: 18,
    color: 'cafe', abierta: true, sombrero: true,
  },
  {
    id: 'sombrero-rectangular',
    nombre: 'Caja rectangular para sombrero',
    descripcion: 'Con asa, puerta al frente y soporte que cuida el ala',
    fotos: ['maletin.jpg', 'sombrero-plana.jpg', 'sombreros-linea.jpg'],
    forma: 'maletin', largo: 34, ancho: 16, alto: 36,
    color: 'negro', sombrero: true,
  },
  {
    id: 'portafolio',
    nombre: 'Caja portafolio',
    descripcion: 'A color, con asa de cordón',
    fotos: ['portafolio.jpg', 'portafolio-abierto.jpg'],
    forma: 'portafolio', largo: 38, ancho: 10, alto: 30,
    color: 'naranja', acento: '#d3202b',
  },
  {
    id: 'pizza',
    nombre: 'Caja para pizza',
    descripcion: 'Con esquinas recortadas, varios tamaños',
    fotos: ['pizza.jpg'],
    forma: 'pizza', largo: 33, ancho: 33, alto: 5,
  },
  {
    id: 'bolsa-asa',
    nombre: 'Bolsa con asa',
    descripcion: 'Kraft o blanca, varios tamaños',
    fotos: ['bolsas.jpg', 'bolsa-kraft.jpg'],
    forma: 'bolsa', largo: 32, ancho: 12, alto: 26,
  },
  {
    id: 'bolsa-impresa',
    nombre: 'Bolsa impresa',
    descripcion: 'Con listón y costados de color',
    fotos: ['bolsa-impresa-2.jpg', 'bolsa-impresa.jpg'],
    forma: 'bolsa', largo: 38, ancho: 14, alto: 30,
    color: 'blanco', acento: '#c4212b', impreso: true,
  },
  {
    id: 'suaje',
    nombre: 'Caja con suaje',
    descripcion: 'Con ranura para sujetar',
    fotos: ['suaje.jpg'],
    forma: 'suaje', largo: 45, ancho: 30, alto: 12,
  },
  {
    id: 'a-color',
    nombre: 'Caja a color',
    descripcion: 'Negra o blanca, con tapa integrada',
    fotos: ['negra.jpg'],
    forma: 'caja', largo: 42, ancho: 30, alto: 9,
    color: 'negro',
  },
  {
    id: 'impresa-dentro',
    nombre: 'Caja impresa por dentro',
    descripcion: 'Un mensaje para quien la abre',
    fotos: ['interior.jpg'],
    forma: 'dentro', largo: 28, ancho: 20, alto: 10,
    abierta: true, impreso: true,
  },
  {
    id: 'impresa-fuera',
    nombre: 'Caja impresa por fuera',
    descripcion: 'Con tu logotipo y tus datos',
    fotos: ['caja-impresa.jpg'],
    forma: 'caja', largo: 20, ancho: 10, alto: 32,
    impreso: true,
  },
];

export const productos = todos
  .filter((p) => (demo ? productosDemo.includes(p.id) : p.visible !== false))
  .map((p) => ({ ...p, fotos: p.fotos.map((f) => `/img/${f}`) }));
export const buscarProducto = (id: string) => productos.find((p) => p.id === id);
export const buscarColor = (id: string) => colores.find((c) => c.id === id);
