import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Menampilkan notifikasi ketika aplikasi sedang dibuka
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Meminta izin notifikasi
export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const currentPermission = await Notifications.getPermissionsAsync();

    let finalStatus = currentPermission.status;

    if (finalStatus !== "granted") {
      const requestedPermission = await Notifications.requestPermissionsAsync();

      finalStatus = requestedPermission.status;
    }

    return finalStatus === "granted";
  } catch (error) {
    console.log("Gagal meminta izin notifikasi:", error);
    return false;
  }
}

// Registrasi Expo Push Token
export async function registerForPushNotificationsAsync(): Promise<string> {
  if (!Device.isDevice) {
    throw new Error("Push Notification harus menggunakan perangkat fisik.");
  }

  const granted = await requestNotificationPermission();

  if (!granted) {
    throw new Error("Izin notifikasi belum diberikan.");
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (!projectId) {
    throw new Error("EAS Project ID tidak ditemukan.");
  }

  const pushToken = await Notifications.getExpoPushTokenAsync({
    projectId,
  });

  console.log("Expo Push Token:", pushToken.data);

  return pushToken.data;
}

// Notifikasi langsung
export async function sendTestNotification(): Promise<void> {
  const granted = await requestNotificationPermission();

  if (!granted) {
    throw new Error("Izin notifikasi belum diberikan.");
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Thriftly",
      body: "Notifikasi berhasil! Selamat datang kembali di Thriftly.",
      sound: "default",
    },
    trigger: null,
  });
}

// Notifikasi aplikasi
export async function sendAppNotification(
  title: string,
  body: string,
): Promise<void> {
  const granted = await requestNotificationPermission();

  if (!granted) {
    console.log("Izin notifikasi belum diberikan.");
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: "default",
    },
    trigger: null,
  });
}

// Notifikasi terjadwal setiap hari
export async function scheduleDailyNotification(
  hour: number,
  minute: number,
): Promise<string> {
  const granted = await requestNotificationPermission();

  if (!granted) {
    throw new Error("Izin notifikasi belum diberikan.");
  }

  return await Notifications.scheduleNotificationAsync({
    content: {
      title: "Promo Thriftly!",
      body: "Yuk cek koleksi pakaian preloved terbaru di Thriftly!",
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

// Pengingat setelah 30 menit
export async function scheduleReminder(): Promise<string> {
  const granted = await requestNotificationPermission();

  if (!granted) {
    throw new Error("Izin notifikasi belum diberikan.");
  }

  return await Notifications.scheduleNotificationAsync({
    content: {
      title: "Jangan lupa Thriftly!",
      body: "Yuk kembali dan lihat koleksi favoritmu.",
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 30 * 60,
    },
  });
}

// Membatalkan notifikasi terjadwal
export async function cancelScheduledNotification(
  notificationId: string,
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

// DEMO: NOTIFIKASI BERBASIS KONDISI DATA PESANAN
const ORDER_NOTIFICATION_KEY = "thriftly-active-orders";

export async function syncOrderConditionNotification(
  orderCount: number,
): Promise<void> {
  const granted = await requestNotificationPermission();

  if (!granted) return;

  // Channel Android
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("order-status", {
      name: "Status Pesanan",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  // Periksa notifikasi yang sedang tampil
  const presented = await Notifications.getPresentedNotificationsAsync();

  const existing = presented.find(
    (item) =>
      item.request.content.data?.notificationKey === ORDER_NOTIFICATION_KEY,
  );

  // Jika kondisi tidak terpenuhi, hilangkan notifikasi
  if (orderCount === 0) {
    if (existing) {
      await Notifications.dismissNotificationAsync(existing.request.identifier);
    }
    return;
  }

  // Jika notifikasi sudah ada, jangan membuat duplikat
  if (existing) return;

  // Jika kondisi terpenuhi, tampilkan notifikasi
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Pesanan Thriftly",
      body: `Kamu memiliki ${orderCount} pesanan. Cek riwayat pesananmu!`,
      data: {
        notificationKey: ORDER_NOTIFICATION_KEY,
        route: "/buyer",
      },
      sound: "default",
      ...(Platform.OS === "android" ? { channelId: "order-status" } : {}),
    },
    trigger: null,
  });
}
