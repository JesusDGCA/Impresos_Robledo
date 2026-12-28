import { usePedido } from '../lib/usePedido';

export default function ContadorPedido() {
  return <b aria-live="polite">{usePedido().length}</b>;
}
