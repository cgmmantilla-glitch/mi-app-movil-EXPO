
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function solicitarPermisoNotificaciones(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('ruta-patrimonial', {
        name: 'Notificaciones de Ruta Patrimonial',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        sound: 'default',
      });
    }

    const permisoActual = await Notifications.getPermissionsAsync();

    if (permisoActual.granted) {
      return true;
    }

    const permisoSolicitado =
      await Notifications.requestPermissionsAsync();

    return permisoSolicitado.granted;
  } catch (error) {
    console.error('Error al solicitar notificaciones:', error);
    return false;
  }
}

export async function enviarNotificacion(
  titulo: string,
  cuerpo: string
): Promise<boolean> {
  try {
    const permiso = await solicitarPermisoNotificaciones();

    if (!permiso) {
      return false;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: titulo,
        body: cuerpo,
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
        channelId: 'ruta-patrimonial',
      },
    });

    return true;
  } catch (error) {
    console.error('Error al enviar notificación:', error);
    return false;
  }
}
