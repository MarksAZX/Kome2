import { LocalNotifications } from '@capacitor/local-notifications';

export async function requestNotificationPermission() {
  try {
    const { display } = await LocalNotifications.requestPermissions();
    return display === 'granted';
  } catch (e) {
    console.warn('LocalNotifications not available', e);
    return false;
  }
}

export async function scheduleWaterReminder(hours: number = 2) {
  try {
    await LocalNotifications.schedule({
      notifications: [
        {
          title: 'Hora de beber água!',
          body: 'Mantenha-se hidratado para bater sua meta diária.',
          id: 1,
          schedule: { at: new Date(Date.now() + 1000 * 60 * 60 * hours) },
          sound: 'beep.wav',
        }
      ]
    });
  } catch (e) {
    console.warn('Failed to schedule water reminder', e);
  }
}

export async function scheduleEveningReview() {
  try {
    const now = new Date();
    const evening = new Date();
    evening.setHours(20, 0, 0, 0);
    
    if (now.getTime() > evening.getTime()) {
      evening.setDate(evening.getDate() + 1);
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          title: 'Resumo do Dia',
          body: 'Como foram suas metas hoje? Não esqueça de registrar!',
          id: 2,
          schedule: { at: evening, repeats: true, every: 'day' }
        }
      ]
    });
  } catch (e) {
    console.warn('Failed to schedule evening review', e);
  }
}

export async function cancelAllNotifications() {
  try {
    await LocalNotifications.cancel({ notifications: [{ id: 1 }, { id: 2 }] });
  } catch (e) {
    console.warn('Failed to cancel notifications', e);
  }
}
