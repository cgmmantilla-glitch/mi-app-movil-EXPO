import os
import sys
import django
from pathlib import Path

# Agregar la carpeta backend a la ruta de Python
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

django.setup()

from infrastructure.supabase_client import supabase

try:
    resultado = supabase.table('sitios').select('*').limit(1).execute()

    print("Conexión con Supabase exitosa.")
    print("Resultado:", resultado.data)

except Exception as error:
    print("Error al conectar con Supabase:", error)