import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export async function requestNotificationPermission() {
  try {
    if (Capacitor.isNativePlatform()) {
      const { display } = await LocalNotifications.requestPermissions();
      return display === 'granted';
    } else {
      if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
      }
      return false;
    }
  } catch (e) {
    console.warn('Notifications not available', e);
    return false;
  }
}

export async function showWebNotification(title: string, options?: NotificationOptions) {
  if (!('Notification' in window)) return;
  
  if (Notification.permission === 'granted') {
    try {
      const registration = await navigator.serviceWorker.ready;
      if (registration) {
        await registration.showNotification(title, {
          icon: '/android-chrome-192x192.png',
          badge: '/android-chrome-192x192.png',
          ...options
        });
      } else {
        new Notification(title, { icon: '/android-chrome-192x192.png', ...options });
      }
    } catch (e) {
      new Notification(title, { icon: '/android-chrome-192x192.png', ...options });
    }
  }
}

export async function scheduleWaterReminder(hours: number = 2) {
  try {
    if (Capacitor.isNativePlatform()) {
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
    } else {
      // For web PWA, fallback to immediate timeout if app is open
      setTimeout(() => {
        showWebNotification('Hora de beber água!', {
          body: 'Mantenha-se hidratado para bater sua meta diária.'
        });
      }, 1000 * 60 * 60 * hours);
    }
  } catch (e) {
    console.warn('Failed to schedule water reminder', e);
  }
}

export async function scheduleEveningReview() {
  try {
    if (Capacitor.isNativePlatform()) {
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
    }
  } catch (e) {
    console.warn('Failed to schedule evening review', e);
  }
}

export async function cancelAllNotifications() {
  try {
    if (Capacitor.isNativePlatform()) {
      await LocalNotifications.cancel({ notifications: [{ id: 1 }, { id: 2 }] });
    }
  } catch (e) {
    console.warn('Failed to cancel notifications', e);
  }
}
