import { useState } from 'react';
import { buscarProducto } from '../data/productos';
import { cambiarPiezas, quitar } from '../lib/pedido';
import { usePedido } from '../lib/usePedido';
import { negocio } from '../data/negocio';
import { detalle, enlaceWhatsApp, mensajePedido } from '../lib/whatsapp';

export default function Pedido() {
  const pedido = usePedido();
  const [cliente, setCliente] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [notas, setNotas] = useState('');
  const vacio = pedido.length === 0;

  return (
    <section className="band" id="pedido">
      <div>
        <div className="top"><h2>Tu pedido</h2></div>
        <ul id="lista">
          {vacio && <li className="vacio">Todavía no agregas productos.</li>}
          {pedido.map((r) => {
            const p = buscarProducto(r.producto)!;
            return (
              <li key={r.id}>
                <img src={p.fotos[0]} alt="" />
                <div><h3>{p.nombre}</h3><span>{detalle(r)}</span></div>
                <label>Piezas
                  <input type="number" inputMode="numeric" min="1" defaultValue={r.piezas}
                    onChange={(e) => cambiarPiezas(r.id, Math.max(1, parseInt(e.target.value) || 1))} />
                </label>
                <button type="button" aria-label={`Quitar ${p.nombre}`} onClick={() => quitar(r.id)}>Quitar</button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="envio">
        <label>Tu nombre<input maxLength={60} autoComplete="name" value={cliente} onChange={(e) => setCliente(e.target.value)} /></label>
        <label>Tu ciudad<input maxLength={60} autoComplete="address-level2" placeholder={negocio.ciudad.split(',')[0]} value={ciudad} onChange={(e) => setCiudad(e.target.value)} /></label>
        <label>Notas (opcional)<input maxLength={200} placeholder="Entrega, material, fecha" value={notas} onChange={(e) => setNotas(e.target.value)} /></label>
        {negocio.whatsapp ? <>
        {vacio
          ? <a className="btn" aria-disabled="true" href="#cotizar">Agrega un producto para enviar</a>
          : <a className="btn" target="_blank" rel="noopener" href={enlaceWhatsApp(mensajePedido(pedido, cliente.trim(), ciudad.trim(), notas.trim()))}>Enviar pedido por WhatsApp</a>}
        <small>Se abre un chat con tu pedido ya escrito. Ahí te atiende una persona y afinan detalles, precio, entrega y pago. En la página no se paga nada.</small>
        <small>{negocio.responsable || negocio.nombre}, con domicilio en {negocio.direccion}, {negocio.ciudad}, usa tu nombre, ciudad, teléfono y pedido solo para cotizar, fabricar y entregar. No pedimos datos sensibles. Para limitar su uso, escríbenos por WhatsApp. <a href="/aviso-de-privacidad">Ver el aviso de privacidad</a></small>
        </> : <p className="aviso-demo">El envío del pedido se activa en la versión final.</p>}
      </div>
    </section>
  );
}
