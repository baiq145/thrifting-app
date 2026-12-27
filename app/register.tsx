import { useAuth } from "@/context/AuthContext";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function RegisterScreen() {
  const { signUp } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email.trim() || !password || !confirmPassword) {
      Alert.alert("Register", "Semua field wajib diisi.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Register", "Password minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Register", "Konfirmasi password tidak sama.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await signUp(email.trim(), password);

      if (error) {
        Alert.alert("Register Gagal", error.message);
        return;
      }

      Alert.alert(
        "Register Berhasil",
        "Akun berhasil dibuat. Silakan login menggunakan akun tersebut.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/login" as any),
          },
        ],
      );
    } catch (error: any) {
      Alert.alert(
        "Register Gagal",
        error?.message ?? "Terjadi kesalahan saat membuat akun.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <View style={styles.brandIcon}>
            <Text style={styles.brandIconText}>T</Text>
          </View>

          <Text style={styles.brand}>THRIFTLY</Text>
          <Text style={styles.title}>Buat Akun Baru</Text>
          <Text style={styles.subtitle}>
            Daftar dan mulai jelajahi koleksi fashion Thriftly.
          </Text>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Registrasi</Text>
            <Text style={styles.formDescription}>
              Lengkapi informasi berikut untuk membuat akun.
            </Text>

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="contoh@email.com"
              placeholderTextColor="#9A9A9A"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />

            <Text style={styles.label}>Password</Text>
            <Text style={styles.helper}>
              Gunakan password minimal 6 karakter.
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Buat password"
              placeholderTextColor="#9A9A9A"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!loading}
            />

            <Text style={styles.label}>Konfirmasi Password</Text>
            <Text style={styles.helper}>
              Masukkan kembali password yang sama.
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Ulangi password"
              placeholderTextColor="#9A9A9A"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              editable={!loading}
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Buat Akun</Text>
              )}
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              onPress={() => router.replace("/login" as any)}
              disabled={loading}
              style={styles.linkButton}
            >
              <Text style={styles.linkText}>
                Sudah punya akun? <Text style={styles.linkBold}>Login</Text>
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>
            THRIFTLY {"\u2022"} Temukan gaya, gunakan kembali.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F4F5F0",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 30,
  },
  container: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingHorizontal: 24,
  },
  brandIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: "#304B38",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 12,
  },
  brandIconText: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
  },
  brand: {
    color: "#304B38",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 3,
    textAlign: "center",
    marginBottom: 22,
  },
  title: {
    color: "#26382D",
    fontSize: 27,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 9,
  },
  subtitle: {
    color: "#737B73",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 25,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 23,
    borderWidth: 1,
    borderColor: "#E8EBE5",
  },
  formTitle: {
    color: "#26382D",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 6,
  },
  formDescription: {
    color: "#818981",
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 21,
  },
  label: {
    color: "#344638",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 7,
  },
  helper: {
    color: "#858D85",
    fontSize: 12,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#F8F9F6",
    borderWidth: 1,
    borderColor: "#DDE3DA",
    borderRadius: 11,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 15,
    color: "#26382D",
    marginBottom: 18,
  },
  button: {
    backgroundColor: "#304B38",
    borderRadius: 11,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 5,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#EDF0EB",
    marginTop: 22,
    marginBottom: 18,
  },
  linkButton: {
    alignItems: "center",
  },
  linkText: {
    color: "#737B73",
    fontSize: 13,
  },
  linkBold: {
    color: "#304B38",
    fontWeight: "800",
  },
  footer: {
    color: "#929990",
    fontSize: 11,
    textAlign: "center",
    marginTop: 25,
  },
});
