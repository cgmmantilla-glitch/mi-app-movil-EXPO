from infrastructure.sitio_repository import SitioRepository
from domain.sitio import Sitio


class SitioService:

    def __init__(self):
        self.repository = SitioRepository()

    def listar_sitios(self):
        return self.repository.obtener_todos()

    def buscar_sitio(self, sitio_id):
        return self.repository.obtener_por_id(sitio_id)

    def registrar_sitio(self, nombre, descripcion, categoria, ubicacion):
        sitio = Sitio(
            nombre=nombre,
            descripcion=descripcion,
            categoria=categoria,
            ubicacion=ubicacion
        )
        return self.repository.crear(sitio)

    def editar_sitio(self, sitio_id, nombre, descripcion, categoria, ubicacion):
        sitio = Sitio(
            nombre=nombre,
            descripcion=descripcion,
            categoria=categoria,
            ubicacion=ubicacion
        )
        return self.repository.actualizar(sitio_id, sitio)

    def eliminar_sitio(self, sitio_id):
        return self.repository.eliminar(sitio_id)