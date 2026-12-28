// Estado que comparten los componentes de React (configurador, pedido y contador del menú)
import { atom } from 'nanostores';
import { buscarColor, buscarProducto, productos } from '../data/productos';

export interface Renglon {
  id: string;
  producto: string;
  color: string;
  largo: number; ancho: number; alto: number;
  marca: string;
  piezas: number;
}

const CLAVE = 'robledo-pedido';
export const $pedido = atom<Renglon[]>([]);
/** Producto elegido. "vez" cambia en cada clic, para reaccionar aunque se elija el mismo. */
export const $elegido = atom({ id: productos[0].id, vez: 0 });

let cargado = false;
/** Recupera el pedido guardado en este navegador. Se llama ya en el cliente. */
export function cargarPedido() {
  if (cargado) return;
  cargado = true;
  try {
    const r: Renglon[] = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    // Descarta productos o colores que ya no existan en el catálogo
    $pedido.set(r.filter((x) => buscarProducto(x.producto) && buscarColor(x.color)));
  } catch { /* sin almacenamiento, el pedido vive solo en esta visita */ }
}

function guardar(r: Renglon[]) {
  $pedido.set(r);
  try { localStorage.setItem(CLAVE, JSON.stringify(r)); } catch { /* igual que arriba */ }
}

export const agregar = (r: Omit<Renglon, 'id'>) =>
  guardar([...$pedido.get(), { ...r, id: `${Date.now()}-${$pedido.get().length}` }]);
export const quitar = (id: string) => guardar($pedido.get().filter((r) => r.id !== id));
export const cambiarPiezas = (id: string, piezas: number) =>
  guardar($pedido.get().map((r) => (r.id === id ? { ...r, piezas } : r)));
export const elegir = (id: string) => $elegido.set({ id, vez: $elegido.get().vez + 1 });
