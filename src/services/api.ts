
const API_URL = 'http://192.168.100.43:8000/api/sitios/';

export interface DatosSitio {
  nombre: string;
  descripcion: string;
  categoria: string;
  ubicacion: string;
}

// LISTAR SITIOS
export async function obtenerSitios() {
  const respuesta = await fetch(API_URL);

  if (!respuesta.ok) {
    const error = await respuesta.text();
    throw new Error(`No se pudieron cargar los sitios: ${error}`);
  }

  return await respuesta.json();
}

// REGISTRAR SITIO
export async function crearSitio(datos: DatosSitio) {
  const respuesta = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });

  if (!respuesta.ok) {
    const error = await respuesta.text();
    throw new Error(`No se pudo guardar el sitio: ${error}`);
  }

  return await respuesta.json();
}

// ACTUALIZAR SITIO
export async function actualizarSitio(id: string | number, datos: DatosSitio) {
  const respuesta = await fetch(`${API_URL}${id}/`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });

  if (!respuesta.ok) {
    const error = await respuesta.text();
    throw new Error(`No se pudo actualizar el sitio: ${error}`);
  }

  return await respuesta.json();
}

// ELIMINAR SITIO
export async function eliminarSitio(id: string | number) {
  const respuesta = await fetch(`${API_URL}${id}/`, {
    method: 'DELETE',
  });

  if (!respuesta.ok) {
    const error = await respuesta.text();
    throw new Error(`No se pudo eliminar el sitio: ${error}`);
  }

  return await respuesta.json();
}
