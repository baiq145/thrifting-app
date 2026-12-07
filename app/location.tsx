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
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [accuracy, setAccuracy] = useState<number | null>(null);

  const handleGetLocation = async () => {
    try {
      setLoading(true);

      // Meminta izin akses lokasi
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Izin Lokasi Ditolak",
          "Izinkan akses lokasi agar GPS dapat digunakan.",
        );
        return;
      }

      // Mengambil koordinat GPS
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const lat = currentLocation.coords.latitude;
      const lon = currentLocation.coords.longitude;
      const acc = currentLocation.coords.accuracy;

      setAccuracy(acc);
      setLatitude(lat);
      setLongitude(lon);
      setAddress("");

      // Mengubah koordinat menjadi informasi alamat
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
              : "Informasi alamat tidak tersedia.",
          );
        }
      } catch {
        setAddress(
          "Koordinat berhasil diperoleh, tetapi alamat tidak tersedia.",
        );
      }
    } catch (error) {
      Alert.alert(
        "Gagal Mengambil Lokasi",
        "Pastikan GPS perangkat aktif dan coba lagi.",
      );
    } finally {
      setLoading(false);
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
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Ambil Lokasi GPS</Text>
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
        </View>
      )}

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>Kembali</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7F3",
  },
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
  locationIcon: {
    fontSize: 42,
  },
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
  label: {
    color: "#777777",
    fontSize: 12,
    marginTop: 12,
  },
  value: {
    color: "#26382A",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 5,
    lineHeight: 21,
  },
  backButton: {
    backgroundColor: "#26382A",
    margin: 20,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
});
