import { useEffect, useRef, useState } from 'react';
import { noSeAbren } from '../data/productos';
import type { ModeloCaja, Vista } from '../lib/caja3d';

interface Props { modelo: ModeloCaja; abierta: boolean; foto: string; soloFoto: boolean; nombre: string; alternar: () => void }

export default function Vista3D({ modelo, abierta, foto, soloFoto, nombre, alternar }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const [vista, setVista] = useState<Vista | null>(null);

  // Three.js se descarga aparte, para que la página aparezca rápido
  useEffect(() => {
    let vivo = true, v: Vista | undefined;
    import('../lib/caja3d')
      .then(({ crearVista }) => {
        if (!vivo || !caja.current) return;
        v = crearVista(caja.current);
        setVista(v);
      })
      .catch(() => { /* sin WebGL se queda la foto */ });
    return () => { vivo = false; v?.destruir(); };
  }, []);

  const { largo, ancho, alto, forma, color, tinta, marca, acento } = modelo;
  useEffect(() => {
    if (largo && ancho && alto) vista?.poner({ largo, ancho, alto, forma, color, tinta, marca, acento });
  }, [vista, largo, ancho, alto, forma, color, tinta, marca, acento]);
  useEffect(() => vista?.abrir(abierta && !noSeAbren.includes(forma)), [vista, abierta, forma]);

  return (
    <>
      <div id="vista" className={soloFoto ? 'solo-foto' : undefined} ref={caja}>{(!vista || soloFoto) && <img src={foto} alt={nombre} />}</div>
      {soloFoto && <div className="mando"><span>Foto de referencia. Tus medidas se guardan en el pedido.</span></div>}
      {vista && !soloFoto && (
        <div className="mando">
          {!noSeAbren.includes(forma) && (
            <button type="button" aria-pressed={abierta} onClick={alternar}>{abierta ? 'Cerrar caja' : 'Abrir caja'}</button>
          )}
          <span>Arrastra para girarla</span>
        </div>
      )}
    </>
  );
}
