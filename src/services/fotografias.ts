import * as ImagePicker from 'expo-image-picker';

export async function tomarFotografia() {
  const permiso = await ImagePicker.requestCameraPermissionsAsync();

  if (!permiso.granted) {
    throw new Error('Permiso de cámara denegado');
  }

  const resultado = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.7,
  });

  if (resultado.canceled) {
    return null;
  }

  return resultado.assets[0].uri;
}

export async function seleccionarFotografia() {
  const resultado = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
  });

  if (resultado.canceled) {
    return null;
  }

  return resultado.assets[0].uri;
}