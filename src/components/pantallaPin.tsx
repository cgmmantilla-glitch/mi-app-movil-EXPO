
import { useEffect, useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import {
    existePin,
    guardarPin,
    verificarPin,
} from '../services/seguridad';

type Props = {
  onDesbloquear: () => void;
};

export default function PantallaPin({ onDesbloquear }: Props) {
  const [configurado, setConfigurado] = useState<boolean | null>(null);
  const [pin, setPin] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    comprobarConfiguracion();
  }, []);

  async function comprobarConfiguracion() {
    try {
      const existe = await existePin();
      setConfigurado(existe);
    } catch {
      Alert.alert('Error', 'No se pudo comprobar el PIN.');
    }
  }

  async function continuar() {
    if (pin.length !== 4) {
      Alert.alert('PIN incompleto', 'Ingresa los 4 dígitos.');
      return;
    }

    setCargando(true);

    try {
      if (!configurado) {
        if (pin !== confirmacion) {
          Alert.alert('Error', 'Los PIN no coinciden.');
          setPin('');
          setConfirmacion('');
          return;
        }

        await guardarPin(pin);
        onDesbloquear();
      } else {
        const correcto = await verificarPin(pin);

        if (correcto) {
          onDesbloquear();
        } else {
          Alert.alert('PIN incorrecto', 'Inténtalo nuevamente.');
          setPin('');
        }
      }
    } catch {
      Alert.alert('Error', 'No se pudo procesar el PIN.');
    } finally {
      setCargando(false);
    }
  }

  if (configurado === null) {
    return <View style={styles.contenedor}><Text>Cargando...</Text></View>;
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>RUTA PATRIMONIAL</Text>

      <Text style={styles.subtitulo}>
        {configurado
          ? 'Ingresa tu PIN para continuar'
          : 'Crea tu PIN de seguridad'}
      </Text>

      <TextInput
        style={styles.input}
        value={pin}
        onChangeText={setPin}
        keyboardType="number-pad"
        maxLength={4}
        secureTextEntry
        placeholder="••••"
        placeholderTextColor="#999"
        textAlign="center"
      />

      {!configurado && (
        <>
          <Text style={styles.etiqueta}>Confirma tu PIN</Text>
          <TextInput
            style={styles.input}
            value={confirmacion}
            onChangeText={setConfirmacion}
            keyboardType="number-pad"
            maxLength={4}
            secureTextEntry
            placeholder="••••"
            placeholderTextColor="#999"
            textAlign="center"
          />
        </>
      )}

      <TouchableOpacity
        style={styles.boton}
        onPress={continuar}
        disabled={cargando}
      >
        <Text style={styles.textoBoton}>
          {cargando
            ? 'Procesando...'
            : configurado
              ? 'Desbloquear'
              : 'Guardar PIN'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F5F1E8',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  titulo: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#244B3C',
    marginBottom: 15,
  },
  subtitulo: {
    fontSize: 16,
    color: '#444',
    marginBottom: 25,
  },
  etiqueta: {
    alignSelf: 'flex-start',
    marginTop: 15,
    marginBottom: 8,
    color: '#333',
  },
  input: {
    width: '75%',
    height: 55,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#244B3C',
    fontSize: 25,
    letterSpacing: 12,
    marginBottom: 15,
  },
  boton: {
    backgroundColor: '#244B3C',
    padding: 16,
    borderRadius: 12,
    width: '75%',
    alignItems: 'center',
    marginTop: 15,
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
