import { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import {
    requestNotificationPermission,
    sendTestNotification,
} from "@/services/notifications";

export default function NotificationsScreen() {
  const [permission, setPermission] = useState("Belum diperiksa");
  const [loading, setLoading] = useState(false);

  const handlePermission = async () => {
    try {
      setLoading(true);

      const granted = await requestNotificationPermission();

      setPermission(granted ? "Diizinkan" : "Ditolak");

      Alert.alert(
        "Status Izin",
        granted
          ? "Izin notifikasi berhasil diberikan."
          : "Izin notifikasi belum diberikan.",
      );
    } catch (error) {
      Alert.alert("Error", String(error));
    } finally {
      setLoading(false);
    }
  };

  const handleTestNotification = async () => {
    try {
      if (permission !== "Diizinkan") {
        Alert.alert(
          "Izin Dibutuhkan",
          "Berikan izin notifikasi terlebih dahulu.",
        );
        return;
      }

      await sendTestNotification();

      Alert.alert("Berhasil", "Notifikasi lokal telah dijadwalkan.");
    } catch (error) {
      Alert.alert("Gagal", String(error));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Demo Expo Notifications</Text>

      <Text style={styles.description}>
        Uji fitur izin dan notifikasi lokal pada aplikasi Thriftly.
      </Text>

      <Text style={styles.status}>Status izin: {permission}</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={handlePermission}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Memproses..." : "Minta Izin Notifikasi"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={handleTestNotification}>
        <Text style={styles.buttonText}>Kirim Notifikasi Tes</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F3EC",
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#26382D",
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: "#555",
    marginBottom: 24,
  },
  status: {
    fontSize: 16,
    fontWeight: "700",
    color: "#26382D",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#26382D",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
