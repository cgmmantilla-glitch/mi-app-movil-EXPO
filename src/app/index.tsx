
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import PantallaPin from '../components/pantallaPin';
import { escucharMovimiento } from '../services/acelerometro';
import {
  actualizarSitio,
  crearSitio,
  eliminarSitio,
  obtenerSitios,
  type DatosSitio,
} from '../services/api';
import { compartirSitio } from '../services/compartir';
import {
  seleccionarFotografia,
  tomarFotografia,
} from '../services/fotografias';
import { enviarNotificacion } from '../services/notificaciones';
import { obtenerUbicacion } from '../services/ubicacion';

async function vibracionTactil() {
  await Haptics.selectionAsync();
}

type Sitio = {
  id: string | number;
  nombre: string;
  descripcion: string;
  categoria?: string;
  ubicacion?: string;
};

export default function HomeScreen() {
  const [desbloqueado, setDesbloqueado] = useState(false);

  const [sitios, setSitios] = useState<Sitio[]>([]);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('');
  const [ubicacionTexto, setUbicacionTexto] = useState('');
  const [editando, setEditando] = useState<string | number | null>(null);

  const [ubicacion, setUbicacion] = useState<{
    latitud: number;
    longitud: number;
  } | null>(null);

  const [fotografia, setFotografia] = useState<string | null>(null);
  const [permisoCamara, solicitarPermisoCamara] = useCameraPermissions();
  const [codigoEscaneado, setCodigoEscaneado] = useState<string | null>(null);
  const [mostrarEscaner, setMostrarEscaner] = useState(false);

  const [movimiento, setMovimiento] = useState({
    x: 0,
    y: 0,
    z: 0,
  });

  async function mostrarUbicacion() {
    try {
      const coordenadas = await obtenerUbicacion();
      setUbicacion(coordenadas);
      setUbicacionTexto(
        `${coordenadas.latitud}, ${coordenadas.longitud}`
      );
    } catch (error) {
      Alert.alert('Error', 'No se pudo obtener tu ubicación');
      console.error(error);
    }
  }

  async function compartirInformacion(sitio: Sitio) {
    try {
      await compartirSitio(
        sitio.nombre,
        sitio.descripcion,
        sitio.ubicacion || 'Ubicación no registrada'
      );
    } catch (error) {
      Alert.alert('Error', 'No se pudo compartir la información del sitio.');
      console.error(error);
    }
  }

  function abrirGoogleMaps() {
    if (!ubicacion) {
      Alert.alert('Ubicación', 'Primero debes obtener tu ubicación');
      return;
    }

    const url = `https://www.google.com/maps/search/?api=1&query=${ubicacion.latitud},${ubicacion.longitud}`;

    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'No se pudo abrir Google Maps');
    });
  }

  async function abrirCamara() {
    try {
      const imagen = await tomarFotografia();
      if (imagen) {
        setFotografia(imagen);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir la cámara');
      console.error(error);
    }
  }

  async function abrirGaleria() {
    try {
      const imagen = await seleccionarFotografia();
      if (imagen) {
        setFotografia(imagen);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir la galería');
      console.error(error);
    }
  }

  async function activarEscaner() {
    if (!permisoCamara?.granted) {
      const resultado = await solicitarPermisoCamara();

      if (!resultado.granted) {
        Alert.alert(
          'Permiso necesario',
          'Debes permitir el acceso a la cámara'
        );
        return;
      }
    }

    setCodigoEscaneado(null);
    setMostrarEscaner(true);
  }

  function activarAcelerometro() {
    escucharMovimiento((datos) => {
      setMovimiento(datos);
    });
  }

  async function activarVibracion() {
    await Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success
    );
  }

  async function cargarSitios() {
    try {
      const datos = await obtenerSitios();
      setSitios(datos);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los sitios');
      console.error(error);
    }
  }

  useEffect(() => {
    if (desbloqueado) {
      cargarSitios();
    }
  }, [desbloqueado]);

  function limpiarFormulario() {
    setNombre('');
    setDescripcion('');
    setCategoria('');
    setUbicacionTexto('');
    setEditando(null);
  }

  async function guardarSitio() {
    if (
      !nombre.trim() ||
      !descripcion.trim() ||
      !categoria.trim() ||
      !ubicacionTexto.trim()
    ) {
      Alert.alert('Atención', 'Completa todos los campos');
      return;
    }

    const datos: DatosSitio = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      categoria: categoria.trim(),
      ubicacion: ubicacionTexto.trim(),
    };

    try {
      if (editando !== null) {
        await actualizarSitio(editando, datos);

        await enviarNotificacion(
          'Sitio actualizado',
          `${datos.nombre} se actualizó correctamente.`
        );

        Alert.alert('Éxito', 'Sitio actualizado correctamente');
      } else {
        await crearSitio(datos);

        await enviarNotificacion(
          'Nuevo sitio registrado',
          `${datos.nombre} se guardó correctamente.`
        );

        Alert.alert('Éxito', 'Sitio guardado correctamente');
      }

      limpiarFormulario();
      await cargarSitios();
    } catch (error) {
      const mensaje = error instanceof Error
        ? error.message
        : 'Ocurrió un error desconocido';

      Alert.alert('Error', mensaje);
      console.error('Error al guardar sitio:', error);
    }
  }

  async function eliminarSitioSeleccionado(id: string | number) {
    try {
      await eliminarSitio(id);
      Alert.alert('Éxito', 'Sitio eliminado correctamente');
      await cargarSitios();
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar el sitio');
      console.error(error);
    }
  }

  function prepararEdicion(sitio: Sitio) {
    setNombre(sitio.nombre);
    setDescripcion(sitio.descripcion);
    setCategoria(sitio.categoria || '');
    setUbicacionTexto(sitio.ubicacion || '');
    setEditando(sitio.id);
  }

  if (!desbloqueado) {
    return (
      <PantallaPin
        onDesbloquear={() => setDesbloqueado(true)}
      />
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenido}
      showsVerticalScrollIndicator={true}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.titulo}>Ruta Patrimonial</Text>

      <Text style={styles.subtitulo}>
        Descubre, registra y comparte lugares patrimoniales.
      </Text>

      <Text style={styles.seccion}>Ubicación</Text>

      <TouchableOpacity
        style={styles.boton}
        onPress={async () => {
          await vibracionTactil();
          await mostrarUbicacion();
        }}
      >
        <Text style={styles.textoBoton}>Obtener mi ubicación</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botonSecundario}
        onPress={async () => {
          await vibracionTactil();
          abrirGoogleMaps();
        }}
      >
        <Text style={styles.textoBotonSecundario}>
          Abrir ubicación en Google Maps
        </Text>
      </TouchableOpacity>

      {ubicacion && (
        <View style={styles.tarjeta}>
          <Text style={styles.textoInformacion}>
            Tu ubicación actual
          </Text>
          <Text>Latitud: {ubicacion.latitud}</Text>
          <Text>Longitud: {ubicacion.longitud}</Text>
        </View>
      )}

      <Text style={styles.seccion}>Fotografías</Text>

      <View style={styles.filaBotones}>
        <TouchableOpacity
          style={styles.botonMitad}
          onPress={async () => {
            await vibracionTactil();
            await abrirCamara();
          }}
        >
          <Text style={styles.textoBoton}>Tomar fotografía</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botonMitad}
          onPress={async () => {
            await vibracionTactil();
            await abrirGaleria();
          }}
        >
          <Text style={styles.textoBoton}>Abrir galería</Text>
        </TouchableOpacity>
      </View>

      {fotografia && (
        <View style={styles.tarjeta}>
          <Text style={styles.textoInformacion}>
            Vista previa de la fotografía
          </Text>
          <Image
            source={{ uri: fotografia }}
            style={styles.imagen}
            resizeMode="cover"
          />
        </View>
      )}

      <Text style={styles.seccion}>
        Herramientas del dispositivo
      </Text>

      <TouchableOpacity
        style={styles.boton}
        onPress={async () => {
          await vibracionTactil();
          await activarEscaner();
        }}
      >
        <Text style={styles.textoBoton}>
          Escanear QR o código de barras
        </Text>
      </TouchableOpacity>

      {mostrarEscaner && (
        <View style={styles.escaner}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39'],
            }}
            onBarcodeScanned={({ data }) => {
              setCodigoEscaneado(data);
              setMostrarEscaner(false);
              Alert.alert('Código detectado', data);
            }}
          />
        </View>
      )}

      {codigoEscaneado && (
        <View style={styles.tarjeta}>
          <Text style={styles.textoInformacion}>Código leído</Text>
          <Text>{codigoEscaneado}</Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.boton}
        onPress={async () => {
          await vibracionTactil();
          activarAcelerometro();
        }}
      >
        <Text style={styles.textoBoton}>
          Activar acelerómetro
        </Text>
      </TouchableOpacity>

      <View style={styles.tarjeta}>
        <Text style={styles.textoInformacion}>
          Movimiento del celular
        </Text>
        <Text>X: {movimiento.x.toFixed(2)}</Text>
        <Text>Y: {movimiento.y.toFixed(2)}</Text>
        <Text>Z: {movimiento.z.toFixed(2)}</Text>
      </View>

      <TouchableOpacity
        style={styles.botonSecundario}
        onPress={activarVibracion}
      >
        <Text style={styles.textoBotonSecundario}>
          Probar vibración
        </Text>
      </TouchableOpacity>

      <Text style={styles.seccion}>
        {editando !== null
          ? 'Editar sitio patrimonial'
          : 'Registrar un sitio'}
      </Text>

      <View style={styles.tarjeta}>
        <Text style={styles.etiqueta}>Nombre del sitio</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. El Panecillo"
          value={nombre}
          onChangeText={setNombre}
        />

        <Text style={styles.etiqueta}>Descripción</Text>
        <TextInput
          style={[styles.input, styles.inputMultilinea]}
          placeholder="Describe este lugar patrimonial..."
          value={descripcion}
          onChangeText={setDescripcion}
          multiline
        />

        <Text style={styles.etiqueta}>Categoría</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Mirador, Museo, Iglesia..."
          value={categoria}
          onChangeText={setCategoria}
        />

        <Text style={styles.etiqueta}>Ubicación del sitio</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Quito, Ecuador"
          value={ubicacionTexto}
          onChangeText={setUbicacionTexto}
        />

        <TouchableOpacity
          style={styles.boton}
          onPress={async () => {
            await vibracionTactil();
            await guardarSitio();
          }}
        >
          <Text style={styles.textoBoton}>
            {editando !== null
              ? 'Actualizar sitio'
              : 'Guardar sitio'}
          </Text>
        </TouchableOpacity>

        {editando !== null && (
          <TouchableOpacity
            style={styles.cancelar}
            onPress={limpiarFormulario}
          >
            <Text style={styles.cancelarTexto}>
              Cancelar edición
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.seccion}>Sitios registrados</Text>

      {sitios.length === 0 ? (
        <View style={styles.tarjeta}>
          <Text style={styles.textoVacio}>
            Todavía no hay sitios registrados.
          </Text>
        </View>
      ) : (
        sitios.map((item) => (
          <View key={String(item.id)} style={styles.tarjeta}>
            <Text style={styles.nombre}>{item.nombre}</Text>

            <Text style={styles.descripcion}>
              {item.descripcion}
            </Text>

            {item.categoria ? (
              <Text style={styles.ubicacionSitio}>
                Categoría: {item.categoria}
              </Text>
            ) : null}

            {item.ubicacion ? (
              <Text style={styles.ubicacionSitio}>
                Ubicación: {item.ubicacion}
              </Text>
            ) : null}

            <View style={styles.acciones}>
              <TouchableOpacity
                style={styles.botonAccion}
                onPress={async () => {
                  await vibracionTactil();
                  prepararEdicion(item);
                }}
              >
                <Text style={styles.editar}>Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botonAccion}
                onPress={async () => {
                  await vibracionTactil();
                  await eliminarSitioSeleccionado(item.id);
                }}
              >
                <Text style={styles.eliminar}>Eliminar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botonAccion}
                onPress={async () => {
                  await vibracionTactil();
                  await compartirInformacion(item);
                }}
              >
                <Text style={styles.compartir}>Compartir</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F7',
  },
  contenido: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 60,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#173B57',
    marginBottom: 8,
  },
  subtitulo: {
    color: '#687782',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 15,
  },
  seccion: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#173B57',
    marginTop: 22,
    marginBottom: 14,
  },
  boton: {
    backgroundColor: '#176B87',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  textoBoton: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  botonSecundario: {
    backgroundColor: '#E0EDF2',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  textoBotonSecundario: {
    color: '#176B87',
    fontWeight: 'bold',
    fontSize: 14,
  },
  filaBotones: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  botonMitad: {
    flex: 1,
    backgroundColor: '#176B87',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tarjeta: {
    backgroundColor: 'white',
    padding: 17,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E3E9ED',
  },
  textoInformacion: {
    color: '#173B57',
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 10,
  },
  imagen: {
    width: '100%',
    height: 220,
    borderRadius: 10,
  },
  escaner: {
    height: 300,
    marginVertical: 15,
    borderRadius: 12,
    overflow: 'hidden',
  },
  etiqueta: {
    color: '#173B57',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8FAFB',
    borderWidth: 1,
    borderColor: '#DCE4E8',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    fontSize: 15,
  },
  inputMultilinea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  nombre: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#173B57',
    marginBottom: 8,
  },
  descripcion: {
    color: '#58666F',
    fontSize: 14,
    lineHeight: 21,
  },
  ubicacionSitio: {
    color: '#687782',
    fontSize: 13,
    marginTop: 10,
  },
  acciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 18,
  },
  botonAccion: {
    backgroundColor: '#F0F5F7',
    paddingVertical: 11,
    paddingHorizontal: 15,
    borderRadius: 9,
  },
  editar: {
    color: '#176B87',
    fontWeight: 'bold',
  },
  eliminar: {
    color: '#D32F2F',
    fontWeight: 'bold',
  },
  compartir: {
    color: '#16804A',
    fontWeight: 'bold',
  },
  cancelar: {
    alignItems: 'center',
    padding: 13,
    marginTop: 8,
  },
  cancelarTexto: {
    color: '#D32F2F',
    fontWeight: 'bold',
  },
  textoVacio: {
    color: '#687782',
    textAlign: 'center',
    padding: 10,
  },
});
