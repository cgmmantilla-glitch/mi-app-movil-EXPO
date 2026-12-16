
from django.test import SimpleTestCase
from unittest.mock import patch
from application.sitio_service import SitioService


class SitioServiceTest(SimpleTestCase):

    @patch('application.sitio_service.SitioRepository')
    def test_listar_sitios(self, MockRepository):
        repositorio = MockRepository.return_value
        repositorio.obtener_todos.return_value = [
            {'id': '1', 'nombre': 'Panecillo'}
        ]

        servicio = SitioService()
        resultado = servicio.listar_sitios()

        self.assertEqual(len(resultado), 1)
        self.assertEqual(resultado[0]['nombre'], 'Panecillo')

    @patch('application.sitio_service.SitioRepository')
    def test_registrar_sitio(self, MockRepository):
        repositorio = MockRepository.return_value
        repositorio.crear.return_value = [
            {'id': '2', 'nombre': 'Mitad del Mundo'}
        ]

        servicio = SitioService()
        resultado = servicio.registrar_sitio(
            'Mitad del Mundo',
            'Monumento turístico',
            'Monumento',
            'Quito'
        )

        self.assertEqual(resultado[0]['nombre'], 'Mitad del Mundo')
        repositorio.crear.assert_called_once()

    @patch('application.sitio_service.SitioRepository')
    def test_buscar_sitio(self, MockRepository):
        repositorio = MockRepository.return_value
        repositorio.obtener_por_id.return_value = [
            {'id': '1', 'nombre': 'Panecillo'}
        ]

        servicio = SitioService()
        resultado = servicio.buscar_sitio('1')

        self.assertEqual(resultado[0]['nombre'], 'Panecillo')
        repositorio.obtener_por_id.assert_called_once_with('1')

    @patch('application.sitio_service.SitioRepository')
    def test_editar_sitio(self, MockRepository):
        repositorio = MockRepository.return_value
        repositorio.actualizar.return_value = [
            {'id': '1', 'nombre': 'Panecillo actualizado'}
        ]

        servicio = SitioService()
        resultado = servicio.editar_sitio(
            '1',
            'Panecillo actualizado',
            'Mirador turístico',
            'Mirador',
            'Quito'
        )

        self.assertEqual(resultado[0]['nombre'], 'Panecillo actualizado')
        repositorio.actualizar.assert_called_once()

    @patch('application.sitio_service.SitioRepository')
    def test_eliminar_sitio(self, MockRepository):
        repositorio = MockRepository.return_value
        repositorio.eliminar.return_value = [
            {'id': '1'}
        ]

        servicio = SitioService()
        resultado = servicio.eliminar_sitio('1')

        self.assertEqual(resultado[0]['id'], '1')
        repositorio.eliminar.assert_called_once_with('1')
