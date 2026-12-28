import { demo } from './demo';

interface Negocio {
  nombre: string; responsable: string; whatsapp: string; telefono: string;
  direccion: string; ciudad: string; messenger: string; facebook: string;
}

// Datos del negocio. Cambia aquí y se actualiza toda la página.
const real: Negocio = {
  nombre: 'Impresos Robledo',
  // PENDIENTE: nombre completo de la persona dueña o razón social. Lo pide el aviso de privacidad.
  // Mientras esté vacío, el aviso dice que es un borrador.
  responsable: '',
  // 52 + los 10 dígitos, sin espacios ni signos. Aquí llegan los pedidos.
  whatsapp: '524773555296',
  telefono: '477 355 5296', // como se lee en la página
  direccion: 'Calle Rio Verde 501, colonia San Miguel',
  ciudad: 'León, Guanajuato',
  messenger: 'https://m.me/61595486184141',
  facebook: 'https://www.facebook.com/profile.php?id=61595486184141',
};

// Datos de plantilla para la versión básica. Lo que está vacío no se muestra.
const plantilla: Negocio = {
  nombre: 'Impresos Robledo',
  responsable: '',
  whatsapp: '',
  telefono: '000 000 0000',
  direccion: 'Calle Ejemplo 123, colonia Ejemplo',
  ciudad: 'Ciudad, Estado',
  messenger: '',
  facebook: '',
};

export const negocio = demo ? plantilla : real;
