import { Share } from 'react-native';

export async function compartirSitio(
  nombre: string,
  descripcion: string,
  ubicacion: string
) {
  const mensaje = `
RUTA PATRIMONIAL

Sitio: ${nombre}

Descripción: ${descripcion}

Ubicación: ${ubicacion}

Conoce y descubre los lugares patrimoniales.
  `;

  const resultado = await Share.share({
    message: mensaje,
    title: `Conoce ${nombre}`,
  });

  return resultado;
}