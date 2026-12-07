import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/services/supabase";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function AdminScreen() {
  const { user, signOut } = useAuth();

  const [usersCount, setUsersCount] = useState(0);
  const [productsCount, setProductsCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);

    const [users, products, orders] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
    ]);

    if (users.error || products.error || orders.error) {
      Alert.alert(
        "Informasi",
        "Sebagian data belum dapat dimuat. Periksa kebijakan akses Supabase.",
      );
    }

    setUsersCount(users.count ?? 0);
    setProductsCount(products.count ?? 0);
    setOrdersCount(orders.count ?? 0);
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogout = async () => {
    const { error } = await signOut();

    if (error) {
      Alert.alert("Logout Gagal", error.message);
      return;
    }

    router.replace("/login");
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>THRIFTLY</Text>
          <Text style={styles.title}>Dashboard Admin</Text>
          <Text style={styles.subtitle}>Kelola sistem Thriftly.</Text>
        </View>

        <TouchableOpacity style={styles.logout} onPress={handleLogout}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.profile}>
        <Text style={styles.profileLabel}>Administrator</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.role}>ROLE: ADMIN</Text>
      </View>

      <Text style={styles.sectionTitle}>Ringkasan Sistem</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#4F6F52" />
      ) : (
        <View style={styles.stats}>
          <View style={styles.card}>
            <Text style={styles.icon}>👥</Text>
            <Text style={styles.number}>{usersCount}</Text>
            <Text style={styles.cardLabel}>Pengguna</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.icon}>👕</Text>
            <Text style={styles.number}>{productsCount}</Text>
            <Text style={styles.cardLabel}>Produk</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.icon}>📦</Text>
            <Text style={styles.number}>{ordersCount}</Text>
            <Text style={styles.cardLabel}>Pesanan</Text>
          </View>
        </View>
      )}

      <Text style={styles.sectionTitle}>Manajemen Sistem</Text>

      <View style={styles.menuCard}>
        <Text style={styles.menuTitle}>👥 Data Pengguna</Text>
        <Text style={styles.menuDescription}>
          Informasi akun Admin, Seller, dan Buyer dari tabel profiles.
        </Text>
      </View>

      <View style={styles.menuCard}>
        <Text style={styles.menuTitle}>👕 Data Produk</Text>
        <Text style={styles.menuDescription}>
          Informasi produk yang dikelola penjual melalui tabel products.
        </Text>
      </View>

      <View style={styles.menuCard}>
        <Text style={styles.menuTitle}>📦 Data Pesanan</Text>
        <Text style={styles.menuDescription}>
          Informasi transaksi pembeli dan penjual melalui tabel orders.
        </Text>
      </View>

      <TouchableOpacity style={styles.refresh} onPress={loadDashboard}>
        <Text style={styles.refreshText}>Muat Ulang Data</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.homeButton}
        onPress={() => router.replace("/")}
      >
        <Text style={styles.homeButtonText}>← Kembali ke Halaman Utama</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8F5",
    padding: 20,
  },
  header: {
    marginTop: 45,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    color: "#4F6F52",
    fontWeight: "900",
    letterSpacing: 2,
    fontSize: 12,
  },
  title: {
    color: "#26382A",
    fontSize: 25,
    fontWeight: "900",
    marginTop: 8,
  },
  subtitle: {
    color: "#777",
    marginTop: 5,
  },
  logout: {
    backgroundColor: "#26382A",
    padding: 12,
    borderRadius: 10,
  },
  logoutText: {
    color: "#FFF",
    fontWeight: "700",
  },
  profile: {
    backgroundColor: "#26382A",
    padding: 20,
    borderRadius: 16,
    marginTop: 25,
  },
  profileLabel: {
    color: "#DCE8DA",
    fontSize: 13,
  },
  email: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 15,
    marginTop: 8,
  },
  role: {
    color: "#C7D9C4",
    fontSize: 11,
    marginTop: 10,
    fontWeight: "900",
  },
  sectionTitle: {
    fontSize: 18,
    color: "#26382A",
    fontWeight: "900",
    marginTop: 28,
    marginBottom: 15,
  },
  stats: {
    flexDirection: "row",
    gap: 10,
  },
  card: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4E8E2",
  },
  icon: {
    fontSize: 24,
  },
  number: {
    fontSize: 24,
    fontWeight: "900",
    color: "#4F6F52",
    marginTop: 8,
  },
  cardLabel: {
    fontSize: 11,
    color: "#666",
    marginTop: 5,
  },
  menuCard: {
    backgroundColor: "#FFF",
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E4E8E2",
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#26382A",
  },
  menuDescription: {
    color: "#777",
    fontSize: 13,
    marginTop: 8,
    lineHeight: 19,
  },
  refresh: {
    backgroundColor: "#4F6F52",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  refreshText: {
    color: "#FFF",
    fontWeight: "800",
  },
  homeButton: {
    backgroundColor: "#26382A",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
    marginBottom: 35,
  },
  homeButtonText: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 14,
  },
});
