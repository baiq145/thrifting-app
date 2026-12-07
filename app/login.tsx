import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/services/supabase";
import { sendAppNotification } from "@/services/notifications";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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

    const { data: { user: loggedInUser } } = await supabase.auth.getUser();

    if (!loggedInUser) {
      Alert.alert("Login Berhasil", "Akun berhasil masuk, tetapi data pengguna belum tersedia.");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", loggedInUser.id)
      .single();

    if (profileError || !profile) {
      Alert.alert("Login Berhasil", "Berhasil masuk, tetapi role akun gagal dibaca.");
      return;
    }

    const roleName =
      profile.role === "admin" ? "Admin" :
      profile.role === "buyer" ? "Buyer" :
      profile.role === "seller" ? "Seller" : "Pengguna";

    Alert.alert(
      "Login Berhasil",
      `Berhasil login sebagai ${roleName}! Selamat datang di Thriftly.`
    );

    try {
      await sendAppNotification(
        `Berhasil Login sebagai ${roleName}`,
        "Selamat datang kembali di aplikasi Thriftly!"
      );
    } catch (notificationError) {
      console.log("Notifikasi login gagal:", notificationError);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Thriftly</Text>

      <Text style={styles.subtitle}>Masuk ke akun kamu</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        editable={!loading}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!loading}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Masuk</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.push("./register")}
        disabled={loading}
      >
        <Text style={styles.registerText}>Belum punya akun? Daftar</Text>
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
    fontSize: 32,
    fontWeight: "800",
    color: "#26382D",
    textAlign: "center",
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 16,
    color: "#666666",
    textAlign: "center",
    marginBottom: 30,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8D2C8",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 14,
  },

  button: {
    backgroundColor: "#26382D",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 6,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  registerText: {
    textAlign: "center",
    color: "#26382D",
    fontWeight: "600",
    marginTop: 20,
  },
});

