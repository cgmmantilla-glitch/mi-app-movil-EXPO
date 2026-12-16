from infrastructure.supabase_client import supabase
from domain.sitio import Sitio


class SitioRepository:

    def obtener_todos(self):
        respuesta = supabase.table('sitios').select('*').execute()
        return respuesta.data

    def obtener_por_id(self, sitio_id):
        respuesta = (
            supabase.table('sitios')
            .select('*')
            .eq('id', sitio_id)
            .execute()
        )
        return respuesta.data

    def crear(self, sitio: Sitio):
        datos = {
            'nombre': sitio.nombre,
            'descripcion': sitio.descripcion,
            'categoria': sitio.categoria,
            'ubicacion': sitio.ubicacion
        }

        respuesta = supabase.table('sitios').insert(datos).execute()
        return respuesta.data

    def actualizar(self, sitio_id, sitio: Sitio):
        datos = {
            'nombre': sitio.nombre,
            'descripcion': sitio.descripcion,
            'categoria': sitio.categoria,
            'ubicacion': sitio.ubicacion
        }

        respuesta = (
            supabase.table('sitios')
            .update(datos)
            .eq('id', sitio_id)
            .execute()
        )
        return respuesta.data

    def eliminar(self, sitio_id):
        respuesta = (
            supabase.table('sitios')
            .delete()
            .eq('id', sitio_id)
            .execute()
        )
        return respuesta.data