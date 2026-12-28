import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $pedido, cargarPedido, type Renglon } from './pedido';

const VACIO: Renglon[] = [];

/** Pedido actual. Empieza vacío, igual que el HTML generado, y carga lo guardado al montar. */
export function usePedido() {
  const pedido = useStore($pedido);
  const [montado, setMontado] = useState(false);
  useEffect(() => { cargarPedido(); setMontado(true); }, []);
  return montado ? pedido : VACIO;
}
