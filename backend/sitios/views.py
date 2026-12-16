from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny

from application.sitio_service import SitioService


class SitioListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        service = SitioService()
        sitios = service.listar_sitios()
        return Response(sitios, status=status.HTTP_200_OK)

    def post(self, request):
        service = SitioService()

        try:
            resultado = service.registrar_sitio(
                request.data.get('nombre'),
                request.data.get('descripcion'),
                request.data.get('categoria'),
                request.data.get('ubicacion')
            )
            return Response(resultado, status=status.HTTP_201_CREATED)

        except Exception as error:
            return Response(
                {'error': str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )


class SitioDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, sitio_id):
        service = SitioService()
        resultado = service.buscar_sitio(sitio_id)
        return Response(resultado, status=status.HTTP_200_OK)

    def put(self, request, sitio_id):
        service = SitioService()

        try:
            resultado = service.editar_sitio(
                sitio_id,
                request.data.get('nombre'),
                request.data.get('descripcion'),
                request.data.get('categoria'),
                request.data.get('ubicacion')
            )
            return Response(resultado, status=status.HTTP_200_OK)

        except Exception as error:
            return Response(
                {'error': str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

    def delete(self, request, sitio_id):
        service = SitioService()
        resultado = service.eliminar_sitio(sitio_id)
        return Response(
            {'mensaje': 'Sitio eliminado correctamente'},
            status=status.HTTP_200_OK
        )