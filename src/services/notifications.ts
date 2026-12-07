import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Notifikasi Thriftly",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  const currentPermission = await Notifications.getPermissionsAsync();

  let finalStatus = currentPermission.status;

  if (finalStatus !== "granted") {
    const requestedPermission =
      await Notifications.requestPermissionsAsync();

    finalStatus = requestedPermission.status;
  }

  return finalStatus === "granted";
}

export async function sendTestNotification(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Thriftly",
      body: "Notifikasi berhasil! Fitur Expo Notifications aktif.",
    },
    trigger: null,
  });
}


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
    },
    trigger: null,
  });
}
