import { useState, type ReactNode } from 'react';

interface Props { fotos: string[]; nombre: string; /** null si el producto no tiene modelo 3D */ vista3d: ReactNode }

/** Miniaturas con las fotos del producto y, al final, su modelo 3D. */
export default function Galeria({ fotos, nombre, vista3d }: Props) {
  const [ver, setVer] = useState<number | '3d'>(0);
  return (
    <div className="galeria">
      <div className="minis" role="group" aria-label="Fotos y modelo 3D">
        {fotos.map((f, i) => (
          <button type="button" key={f} aria-pressed={ver === i} aria-label={`Foto ${i + 1} de ${fotos.length}`} onClick={() => setVer(i)}>
            <img src={f} alt="" />
          </button>
        ))}
        {vista3d && <button type="button" className="b3d" aria-pressed={ver === '3d'} onClick={() => setVer('3d')}>Ver en 3D</button>}
      </div>
      <div className="grande">
        {ver === '3d' ? vista3d : <img src={fotos[ver]} alt={`${nombre}, foto ${ver + 1}`} />}
      </div>
    </div>
  );
}
