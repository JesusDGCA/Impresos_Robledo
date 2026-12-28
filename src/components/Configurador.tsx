import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { useStore } from '@nanostores/react';
import { buscarColor, buscarProducto, colores, productos } from '../data/productos';
import { $elegido, agregar, elegir } from '../lib/pedido';
import { negocio } from '../data/negocio';
import { detalle, enlaceWhatsApp } from '../lib/whatsapp';
import Galeria from './Galeria';
import Vista3D from './Vista3D';

const MARCA_EJEMPLO = 'Tu marca';
const cm = (t: string) => Math.min(300, Math.max(0, parseFloat(t) || 0));

/** Sin "id" es el configurador del inicio. Con "id" es la página de ese producto, con su galería. */
export default function Configurador({ id }: { id?: string }) {
  const elegido = useStore($elegido);
  const producto = buscarProducto(id ?? elegido.id) ?? productos[0];
  const [medidas, setMedidas] = useState({ largo: `${producto.largo}`, ancho: `${producto.ancho}`, alto: `${producto.alto}` });
  const [color, setColor] = useState(producto.color ?? 'natural');
  const [marca, setMarca] = useState(MARCA_EJEMPLO);
  const [piezas, setPiezas] = useState('100');
  const [abierta, setAbierta] = useState(false);
  const [agregado, setAgregado] = useState(false);
  const eligioColor = useRef(false);

  // Al elegir un producto en la lista se ponen sus medidas y su color
  useEffect(() => {
    if (id || !elegido.vez) return;
    setMedidas({ largo: `${producto.largo}`, ancho: `${producto.ancho}`, alto: `${producto.alto}` });
    if (!eligioColor.current) setColor(producto.color ?? 'natural');
    setAbierta(!!producto.abierta);
  }, [elegido]);

  useEffect(() => {
    if (!agregado) return;
    const t = setTimeout(() => setAgregado(false), 2200);
    return () => clearTimeout(t);
  }, [agregado]);

  const c = buscarColor(color) ?? colores[0];
  const largo = cm(medidas.largo), ancho = cm(medidas.ancho), alto = cm(medidas.alto);

  const m = marca.trim();
  const renglon = { producto: producto.id, color: c.id, largo, ancho, alto, marca: m === MARCA_EJEMPLO ? '' : m, piezas: Math.max(1, parseInt(piezas) || 1) };
  const duda = `Hola, tengo una duda sobre este producto: ${producto.nombre}, ${detalle(renglon)}, ${renglon.piezas} piezas.`;

  function enviar(e: SubmitEvent) {
    e.preventDefault();
    agregar(renglon);
    setAgregado(true);
  }

  const vista3d = (
    <Vista3D
      modelo={{ largo, ancho, alto, forma: producto.forma, color: c.hex, tinta: c.tinta, marca: marca.trim(), acento: producto.acento }}
      abierta={abierta} alternar={() => setAbierta(!abierta)} foto={producto.fotos[0]} soloFoto={!!producto.sin3d} nombre={producto.nombre}
    />
  );

  return (
    <section className={id ? 'band ficha' : 'band'} id="cotizar">
      {id ? (
        <div>
          <a className="volver" href="/#catalogo">Volver al catálogo</a>
          <h1>{producto.nombre}</h1>
          <p>{producto.descripcion}.</p>
        </div>
      ) : (
        <div>
          <h2>Arma tu caja a la medida</h2>
          <p>Pon tus medidas, mira cómo queda y arma tu pedido.{negocio.whatsapp && ' Lo mandas completo por WhatsApp.'}</p>
        </div>
      )}
      <div className="stage">
        {id ? <Galeria fotos={producto.fotos} nombre={producto.nombre} vista3d={producto.sin3d ? null : vista3d} /> : vista3d}
      </div>
      <form onSubmit={enviar}>
        {!id && <label className="all">Producto
          <select value={producto.id} onChange={(e) => elegir(e.target.value)}>
            {productos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </label>}
        {(['largo', 'ancho', 'alto'] as const).map((k) => (
          <label key={k}>{k[0].toUpperCase() + k.slice(1)} (cm)
            <input id={k} type="number" inputMode="decimal" min="1" max="300" step="any" required value={medidas[k]}
              onChange={(e) => setMedidas({ ...medidas, [k]: e.target.value })} />
          </label>
        ))}
        <fieldset className="all">
          <legend>Color</legend>
          {colores.map((x) => (
            <label className="sw" key={x.id}>
              <input type="radio" name="color" value={x.id} checked={x.id === c.id}
                onChange={() => { eligioColor.current = true; setColor(x.id); }} />
              <i style={{ background: x.hex }} />{x.nombre}
            </label>
          ))}
        </fieldset>
        <label className="two">Texto impreso (opcional)
          <input maxLength={22} value={marca} onChange={(e) => setMarca(e.target.value)} />
        </label>
        <label>Piezas
          <input type="number" inputMode="numeric" min="1" value={piezas} onChange={(e) => setPiezas(e.target.value)} />
        </label>
        <button className="btn all" type="submit">{agregado ? 'Agregado. Puedes sumar otro' : 'Agregar al pedido'}</button>
        {id && <a className="btn claro all" href="/#pedido">Ver mi pedido</a>}
        {id && negocio.whatsapp && <a className="duda all" target="_blank" rel="noopener" href={enlaceWhatsApp(duda)}>Tengo una duda, preguntar por WhatsApp</a>}
        <small className="all">La vista 3D es una guía de proporción. El precio y el material se confirman {negocio.whatsapp ? 'por WhatsApp' : 'con el negocio'}.</small>
      </form>
    </section>
  );
}
