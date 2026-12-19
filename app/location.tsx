import { sendAppNotification } from "@/services/notifications";
import { supabase } from "@/services/supabase";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function LocationScreen() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [accuracy, setAccuracy] = useState<number | null>(null);

  const handleGetLocation = async () => {
    try {
      setLoading(true);

      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Izin Lokasi Ditolak",
          "Izinkan akses lokasi agar GPS dapat digunakan.",
        );
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const lat = currentLocation.coords.latitude;
      const lon = currentLocation.coords.longitude;

      setLatitude(lat);
      setLongitude(lon);
      setAccuracy(currentLocation.coords.accuracy);
      setAddress("");

      try {
        const result = await Location.reverseGeocodeAsync({
          latitude: lat,
          longitude: lon,
        });

        if (result.length > 0) {
          const place = result[0];
          const addressParts = [
            place.street,
            place.district,
            place.city,
            place.region,
            place.postalCode,
          ].filter(Boolean);

          setAddress(
            addressParts.length > 0
              ? addressParts.join(", ")
              : "Alamat tidak tersedia.",
          );
        } else {
          setAddress("Alamat tidak tersedia.");
        }
      } catch {
        setAddress("Alamat tidak tersedia.");
      }

      Alert.alert("Lokasi Berhasil", "Lokasi GPS berhasil diperoleh.");

      try {
        await sendAppNotification(
          "Lokasi Berhasil Diakses",
          "Lokasi GPS pengiriman berhasil diperoleh.",
        );
      } catch (error) {
        console.log("Notifikasi lokasi gagal:", error);
      }
    } catch {
      Alert.alert(
        "Gagal Mengambil Lokasi",
        "Pastikan GPS perangkat aktif dan coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLocation = async () => {
    if (latitude === null || longitude === null) {
      Alert.alert("Lokasi Belum Ada", "Ambil lokasi GPS terlebih dahulu.");
      return;
    }

    try {
      setSaving(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        Alert.alert("Gagal", "Silakan login kembali.");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .update({
          shipping_address: address || "Alamat tidak tersedia.",
          latitude,
          longitude,
        })
        .eq("id", user.id)
        .select("id")
        .single();

      if (error || !data) {
        Alert.alert(
          "Gagal Menyimpan Lokasi",
          error?.message || "Data profil tidak ditemukan.",
        );
        return;
      }

      Alert.alert(
        "Berhasil",
        "Alamat dan koordinat pengiriman berhasil disimpan.",
      );

      try {
        await sendAppNotification(
          "Lokasi Berhasil Disimpan",
          "Alamat pengiriman kamu berhasil diperbarui.",
        );
      } catch (error) {
        console.log("Notifikasi penyimpanan gagal:", error);
      }
    } catch (error) {
      Alert.alert("Gagal", "Terjadi kesalahan saat menyimpan lokasi.");
      console.log(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>THRIFTLY</Text>
        <Text style={styles.title}>Lokasi Pengiriman</Text>
        <Text style={styles.subtitle}>
          Gunakan lokasi GPS untuk membantu menentukan alamat pengiriman.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.locationIcon}>📍</Text>
        <Text style={styles.cardTitle}>Lokasi Saya</Text>
        <Text style={styles.description}>
          Tekan tombol di bawah untuk mengambil lokasi perangkat kamu.
        </Text>

        <TouchableOpacity
          style={styles.locationButton}
          onPress={handleGetLocation}
          disabled={loading || saving}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Lokasi Saya</Text>
          )}
        </TouchableOpacity>
      </View>

      {latitude !== null && longitude !== null && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Lokasi Berhasil Ditemukan</Text>
          

          <Text style={styles.label}>Latitude</Text>
          <Text style={styles.value}>{latitude}</Text>

          <Text style={styles.label}>Longitude</Text>
          <Text style={styles.value}>{longitude}</Text>

          <Text style={styles.label}>Accuracy</Text>
          <Text style={styles.value}>
            {accuracy !== null
              ? `${accuracy.toFixed(2)} meter`
              : "Tidak tersedia"}
          </Text>

          <Text style={styles.label}>Alamat</Text>
          <Text style={styles.value}>
            {address || "Mencari informasi alamat..."}
          </Text>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveLocation}
            disabled={saving || loading}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Simpan Lokasi Pengiriman</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>Kembali</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7F3" },
  header: {
    backgroundColor: "#26382A",
    padding: 25,
    paddingTop: 55,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  logo: {
    color: "#B9D2B5",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 2,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
    marginTop: 15,
  },
  subtitle: {
    color: "#DCE8DA",
    fontSize: 13,
    marginTop: 8,
    lineHeight: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    margin: 20,
    marginTop: 25,
    padding: 22,
    borderRadius: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4E8E2",
  },
  locationIcon: { fontSize: 42 },
  cardTitle: {
    color: "#26382A",
    fontSize: 19,
    fontWeight: "900",
    marginTop: 12,
  },
  description: {
    color: "#777777",
    textAlign: "center",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  locationButton: {
    backgroundColor: "#4F6F52",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    marginTop: 22,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
  },
  resultCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#DCE8DA",
  },
  resultTitle: {
    color: "#4F6F52",
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 15,
  },
  label: { color: "#777777", fontSize: 12, marginTop: 12 },
  value: {
    color: "#26382A",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 5,
    lineHeight: 21,
  },
  saveButton: {
    backgroundColor: "#26382A",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 22,
  },
  backButton: {
    backgroundColor: "#26382A",
    margin: 20,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  backButtonText: { color: "#FFFFFF", fontWeight: "800" },
});
