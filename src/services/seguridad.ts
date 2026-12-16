
import * as SecureStore from 'expo-secure-store';

const CLAVE_PIN = 'ruta_patrimonial_pin';

export async function existePin(): Promise<boolean> {
  const pin = await SecureStore.getItemAsync(CLAVE_PIN);
  return pin !== null;
}

export async function guardarPin(pin: string): Promise<void> {
  if (!/^\d{4}$/.test(pin)) {
    throw new Error('El PIN debe tener exactamente 4 dígitos');
  }

  await SecureStore.setItemAsync(CLAVE_PIN, pin);
}

export async function verificarPin(pin: string): Promise<boolean> {
  const pinGuardado = await SecureStore.getItemAsync(CLAVE_PIN);
  return pinGuardado === pin;
}

export async function cambiarPin(
  pinActual: string,
  pinNuevo: string
): Promise<boolean> {
  const correcto = await verificarPin(pinActual);

  if (!correcto) {
    return false;
  }

  await guardarPin(pinNuevo);
  return true;
}
