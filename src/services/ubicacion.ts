import * as Location from 'expo-location';

export async function obtenerUbicacion() {
  const { status } = await Location.requestForegroundPermissionsAsync();

  if (status !== 'granted') {
    throw new Error('Permiso de ubicación denegado');
  }

  const ubicacion = await Location.getCurrentPositionAsync({});

  return {
    latitud: ubicacion.coords.latitude,
    longitud: ubicacion.coords.longitude,
  };
}