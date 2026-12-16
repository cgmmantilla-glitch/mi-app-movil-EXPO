
import { obtenerSitios } from '../src/services/api';

describe('Pruebas de la API de Ruta Patrimonial', () => {

  beforeEach(() => {
    jest.restoreAllMocks();
  });

  test('Debe obtener la lista de sitios correctamente', async () => {
    const sitiosFalsos = [
      {
        id: '1',
        nombre: 'Panecillo',
        descripcion: 'Mirador turístico de Quito',
        categoria: 'Mirador',
        ubicacion: 'Quito',
      },
    ];

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => sitiosFalsos,
    }) as jest.Mock;

    const resultado = await obtenerSitios();

    expect(resultado).toEqual(sitiosFalsos);
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  test('Debe mostrar un error si no puede obtener los sitios', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
    }) as jest.Mock;

    await expect(obtenerSitios()).rejects.toThrow(
      'No se pudieron cargar los sitios'
    );
  });

});
