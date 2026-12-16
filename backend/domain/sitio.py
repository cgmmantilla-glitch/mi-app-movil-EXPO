from dataclasses import dataclass
from typing import Optional


@dataclass
class Sitio:
    nombre: str
    descripcion: str
    categoria: str
    ubicacion: str
    id: Optional[str] = None
    creado_en: Optional[str] = None