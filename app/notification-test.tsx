import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    cancelScheduledNotification,
    registerForPushNotificationsAsync,
    scheduleDailyNotification,
    scheduleReminder,
    sendTestNotification,
} from "@/services/notifications";

export default function NotificationTestScreen() {
  const router = useRouter();

  const [dailyId, setDailyId] = useState<string | null>(null);
  const [reminderId, setReminderId] = useState<string | null>(null);
  const [pushToken, setPushToken] = useState("");
  const [status, setStatus] = useState("Belum ada pengujian notifikasi.");

  const handleRegisterPushToken = async () => {
    try {
      setStatus("Sedang melakukan registrasi Push Token...");

      const token = await registerForPushNotificationsAsync();

      setPushToken(token);
      setStatus("Registrasi Expo Push Token berhasil.");

      Alert.alert("Berhasil", "Expo Push Token berhasil diperoleh.");
    } catch (error) {
      setStatus("Registrasi Push Token gagal.");
      Alert.alert(
        "Gagal Registrasi",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
      console.log(error);
    }
  };

  const handleInstantNotification = async () => {
    try {
      await sendTestNotification();
      setStatus("Notifikasi langsung berhasil dikirim.");
      Alert.alert("Berhasil", "Notifikasi langsung telah dijadwalkan.");
    } catch (error) {
      Alert.alert("Gagal", "Tidak dapat mengirim notifikasi.");
      console.log(error);
    }
  };

  const handleDailyNotification = async () => {
    try {
      const id = await scheduleDailyNotification(12, 0);
      setDailyId(id);
      setStatus("Notifikasi harian dijadwalkan pukul 12.00.");
      Alert.alert(
        "Berhasil",
        "Notifikasi dijadwalkan setiap hari pukul 12.00.",
      );
    } catch (error) {
      Alert.alert("Gagal", "Tidak dapat menjadwalkan notifikasi harian.");
      console.log(error);
    }
  };

  const handleReminder = async () => {
    try {
      const id = await scheduleReminder();
      setReminderId(id);
      setStatus("Pengingat dijadwalkan 30 menit dari sekarang.");
      Alert.alert("Berhasil", "Pengingat akan muncul dalam 30 menit.");
    } catch (error) {
      Alert.alert("Gagal", "Tidak dapat menjadwalkan pengingat.");
      console.log(error);
    }
  };

  const handleCancel = async () => {
    try {
      if (dailyId) {
        await cancelScheduledNotification(dailyId);
        setDailyId(null);
      }

      if (reminderId) {
        await cancelScheduledNotification(reminderId);
        setReminderId(null);
      }

      setStatus("Notifikasi terjadwal berhasil dibatalkan.");
      Alert.alert("Berhasil", "Notifikasi terjadwal telah dibatalkan.");
    } catch (error) {
      Alert.alert("Gagal", "Tidak dapat membatalkan notifikasi.");
      console.log(error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>‹ Kembali</Text>
      </Pressable>

      <Text style={styles.logo}>THRIFTLY</Text>
      <Text style={styles.title}>Pengaturan Notifikasi</Text>
      <Text style={styles.subtitle}>
        Uji pemberitahuan lokal, terjadwal, dan push notification pada aplikasi
        Thriftly.
      </Text>

      <View style={styles.statusBox}>
        <Text style={styles.statusTitle}>Status Notifikasi</Text>
        <Text style={styles.statusText}>{status}</Text>
      </View>

      <Text style={styles.sectionTitle}>Push Token Registration</Text>

      <Pressable style={styles.button} onPress={handleRegisterPushToken}>
        <Text style={styles.buttonText}>Registrasi Expo Push Token</Text>
      </Pressable>

      {pushToken ? (
        <View style={styles.tokenBox}>
          <Text style={styles.statusTitle}>Expo Push Token</Text>
          <Text selectable style={styles.tokenText}>
            {pushToken}
          </Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Pengujian Notifikasi Lokal</Text>

      <Pressable style={styles.button} onPress={handleInstantNotification}>
        <Text style={styles.buttonText}>Kirim Notifikasi Langsung</Text>
      </Pressable>

      <Pressable style={styles.button} onPress={handleDailyNotification}>
        <Text style={styles.buttonText}>
          Jadwalkan Notifikasi Harian (12.00)
        </Text>
      </Pressable>

      <Pressable style={styles.button} onPress={handleReminder}>
        <Text style={styles.buttonText}>Jadwalkan Pengingat (30 Menit)</Text>
      </Pressable>

      <Pressable style={styles.cancelButton} onPress={handleCancel}>
        <Text style={styles.buttonText}>Batalkan Notifikasi Terjadwal</Text>
      </Pressable>

      <Text style={styles.note}>
        Registrasi Push Token memerlukan perangkat fisik dan development build.
        Expo Go Android tidak mendukung remote push notification.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F7F8F5",
    padding: 22,
    paddingTop: 55,
  },
  back: {
    color: "#4F6F52",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 28,
  },
  logo: {
    color: "#4F6F52",
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 3,
  },
  title: {
    color: "#26382A",
    fontSize: 25,
    fontWeight: "900",
    marginTop: 10,
  },
  subtitle: {
    color: "#707870",
    fontSize: 14,
    marginTop: 8,
    lineHeight: 21,
  },
  statusBox: {
    backgroundColor: "#E8EDE5",
    borderRadius: 14,
    padding: 16,
    marginTop: 25,
    marginBottom: 28,
  },
  statusTitle: {
    color: "#26382A",
    fontWeight: "900",
    fontSize: 15,
  },
  statusText: {
    color: "#59625B",
    marginTop: 8,
    lineHeight: 20,
  },
  sectionTitle: {
    color: "#26382A",
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 15,
    marginTop: 10,
  },
  button: {
    backgroundColor: "#4F6F52",
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
    marginBottom: 13,
  },
  cancelButton: {
    backgroundColor: "#A34848",
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 5,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    textAlign: "center",
  },
  tokenBox: {
    backgroundColor: "#E8EDE5",
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  tokenText: {
    color: "#26382A",
    fontSize: 12,
    marginTop: 10,
    lineHeight: 19,
  },
  note: {
    color: "#858C85",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 20,
    textAlign: "center",
  },
});
