import { Accelerometer } from 'expo-sensors';

export function escucharMovimiento(
  callback: (datos: { x: number; y: number; z: number }) => void
) {
  Accelerometer.setUpdateInterval(500);

  const suscripcion = Accelerometer.addListener((datos) => {
    callback(datos);
  });

  return suscripcion;
}