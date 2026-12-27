import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/services/supabase";
import { sendAppNotification } from "@/services/notifications";
import { router } from "expo-router";
import { useEffect, useState } from "react";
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

export default function LoginScreen() {
  const { signIn, user, role, loading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || authLoading || !role) return;

    if (role === "admin") {
      router.replace("/admin" as any);
    } else if (role === "seller") {
      router.replace("/seller" as any);
    } else if (role === "buyer") {
      router.replace("/buyer" as any);
    }
  }, [user, role, authLoading]);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Login", "Email dan password wajib diisi.");
      return;
    }

    setLoading(true);

    const { error } = await signIn(email.trim(), password);

    setLoading(false);

    if (error) {
      Alert.alert("Login Gagal", error.message);
      return;
    }

    const {
      data: { user: loggedInUser },
    } = await supabase.auth.getUser();

    if (!loggedInUser) {
      Alert.alert(
        "Login Berhasil",
        "Akun berhasil masuk, tetapi data pengguna belum tersedia.",
      );
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", loggedInUser.id)
      .single();

    if (profileError || !profile) {
      Alert.alert(
        "Login Berhasil",
        "Berhasil masuk, tetapi role akun gagal dibaca.",
      );
      return;
    }

    const roleName =
      profile.role === "admin"
        ? "Admin"
        : profile.role === "buyer"
          ? "Buyer"
          : profile.role === "seller"
            ? "Seller"
            : "Pengguna";

    Alert.alert(
      "Login Berhasil",
      `Berhasil login sebagai ${roleName}! Selamat datang di Thriftly.`,
    );

    try {
      await sendAppNotification(
        `Berhasil Login sebagai ${roleName}`,
        "Selamat datang kembali di aplikasi Thriftly!",
      );
    } catch (notificationError) {
      console.log("Notifikasi login gagal:", notificationError);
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
          <Text style={styles.title}>Selamat Datang Kembali</Text>
          <Text style={styles.subtitle}>
            Masuk ke akun kamu dan temukan fashion favoritmu.
          </Text>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Login Akun</Text>
            <Text style={styles.formDescription}>
              Masukkan informasi akun yang sudah terdaftar.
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
            <TextInput
              style={styles.input}
              placeholder="Masukkan password"
              placeholderTextColor="#9A9A9A"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!loading}
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Masuk ke Akun</Text>
              )}
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              onPress={() => router.push("/register" as any)}
              disabled={loading}
              style={styles.linkButton}
            >
              <Text style={styles.linkText}>
                Belum punya akun? <Text style={styles.linkBold}>Daftar sekarang</Text>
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
    paddingVertical: 35,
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
    marginBottom: 27,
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
    marginBottom: 23,
  },
  label: {
    color: "#344638",
    fontSize: 14,
    fontWeight: "700",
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
    marginBottom: 19,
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
