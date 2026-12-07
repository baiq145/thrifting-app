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

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
};

type Order = {
  id: number;
  total_price: number;
  status: string;
};

export default function BuyerScreen() {
  const { user, signOut } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // =====================================================
  // KEMBALI KE HOME
  // =====================================================

  const handleBackHome = () => {
    router.replace("/");
  };

  // =====================================================
  // LOAD DATA BUYER
  // =====================================================

  const loadBuyerData = async () => {
    if (!user) return;

    setLoading(true);

    const [productResult, orderResult] = await Promise.all([
      supabase
        .from("products")
        .select("id, name, category, price")
        .eq("is_available", true)
        .limit(5),

      supabase
        .from("orders")
        .select("id, total_price, status")
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    if (productResult.error || orderResult.error) {
      Alert.alert(
        "Gagal Memuat Data",
        "Periksa koneksi dan kebijakan akses database.",
      );
    }

    setProducts(productResult.data ?? []);
    setOrders(orderResult.data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    loadBuyerData();
  }, [user?.id]);

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    const { error } = await signOut();

    if (error) {
      Alert.alert("Logout Gagal", error.message);
      return;
    }

    router.replace("/login");
  };

  // =====================================================
  // TAMPILAN
  // =====================================================

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>THRIFTLY</Text>
          <Text style={styles.title}>Dashboard Pembeli</Text>
          <Text style={styles.subtitle}>Temukan pakaian favoritmu.</Text>
        </View>

        <TouchableOpacity style={styles.logout} onPress={handleLogout}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </View>

      {/* TOMBOL KEMBALI KE HOME */}

      <TouchableOpacity style={styles.homeButton} onPress={handleBackHome}>
        <Text style={styles.homeButtonText}>â† Kembali ke Halaman Utama</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.locationButton}
        onPress={() => router.push("/location")}
      >
        <Text style={styles.locationButtonText}>ðŸ“ Cek Lokasi Pengiriman</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.notificationButton}
        onPress={() => router.push("/notifications")}
      >
        <Text style={styles.notificationButtonText}>
          🔔 Notifikasi Thriftly
        </Text>
      </TouchableOpacity>

      {/* PROFIL */}

      <View style={styles.profile}>
        <Text style={styles.profileLabel}>Selamat datang!</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.role}>ROLE: BUYER</Text>
      </View>

      {/* RINGKASAN PEMBELIAN */}

      <Text style={styles.sectionTitle}>Ringkasan Pembelian</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#4F6F52" />
      ) : (
        <View style={styles.summary}>
          <Text style={styles.summaryNumber}>{orders.length}</Text>
          <Text style={styles.summaryLabel}>Total Pesanan Saya</Text>
        </View>
      )}

      {/* PRODUK TERSEDIA */}

      <Text style={styles.sectionTitle}>Produk Tersedia</Text>

      {loading ? (
        <ActivityIndicator size="small" color="#4F6F52" />
      ) : products.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Belum ada produk tersedia.</Text>
        </View>
      ) : (
        products.map((product) => (
          <View key={product.id} style={styles.item}>
            <Text style={styles.itemTitle}>{product.name}</Text>
            <Text style={styles.itemDescription}>{product.category}</Text>
            <Text style={styles.price}>
              Rp {Number(product.price).toLocaleString("id-ID")}
            </Text>
          </View>
        ))
      )}

      {/* RIWAYAT PESANAN */}

      <Text style={styles.sectionTitle}>Riwayat Pesanan</Text>

      {!loading && orders.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Kamu belum memiliki pesanan.</Text>
        </View>
      ) : (
        !loading &&
        orders.map((order) => (
          <View key={order.id} style={styles.item}>
            <Text style={styles.itemTitle}>Pesanan #{order.id}</Text>
            <Text style={styles.itemDescription}>
              Total: Rp {Number(order.total_price).toLocaleString("id-ID")}
            </Text>
            <Text style={styles.status}>Status: {order.status}</Text>
          </View>
        ))
      )}

      {/* REFRESH */}

      <TouchableOpacity style={styles.refresh} onPress={loadBuyerData}>
        <Text style={styles.refreshText}>Muat Ulang Data</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// =======================================================
// STYLE
// =======================================================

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
  locationButton: {
    backgroundColor: "#DCE8DA",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },

  locationButtonText: {
    color: "#26382A",
    fontSize: 14,
    fontWeight: "800",
  },

  // TOMBOL KEMBALI KE HOME

  homeButton: {
    backgroundColor: "#4F6F52",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 22,
  },

  homeButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "800",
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

  summary: {
    backgroundColor: "#FFF",
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E4E8E2",
  },

  summaryNumber: {
    color: "#4F6F52",
    fontSize: 28,
    fontWeight: "900",
  },

  summaryLabel: {
    color: "#666",
    marginTop: 5,
  },

  empty: {
    backgroundColor: "#FFF",
    padding: 18,
    borderRadius: 12,
  },

  emptyText: {
    color: "#777",
    fontSize: 13,
  },

  item: {
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E4E8E2",
  },

  itemTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#26382A",
  },

  itemDescription: {
    fontSize: 13,
    color: "#666",
    marginTop: 6,
  },

  price: {
    color: "#4F6F52",
    fontWeight: "900",
    marginTop: 8,
  },

  status: {
    color: "#4F6F52",
    fontSize: 12,
    marginTop: 6,
    fontWeight: "700",
  },

  refresh: {
    backgroundColor: "#4F6F52",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 35,
  },

  refreshText: {
    color: "#FFF",
    fontWeight: "800",
  },

  notificationButton: {
    backgroundColor: "#DCE8DA",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },

  notificationButtonText: {
    color: "#26382A",
    fontSize: 14,
    fontWeight: "800",
  },
});

