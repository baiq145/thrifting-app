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
  price: number;
};

type Order = {
  id: number;
  total_price: number;
  status: string;
};

export default function SellerScreen() {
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
  // LOAD DATA SELLER
  // =====================================================

  const loadSellerData = async () => {
    if (!user) return;

    setLoading(true);

    const [productResult, orderResult] = await Promise.all([
      supabase
        .from("products")
        .select("id, name, price")
        .eq("seller_id", user.id),

      supabase
        .from("orders")
        .select("id, total_price, status")
        .eq("seller_id", user.id)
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
    loadSellerData();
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
  // TAMPILAN DASHBOARD SELLER
  // =====================================================

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>THRIFTLY SELLER</Text>
          <Text style={styles.title}>Dashboard Penjual</Text>
          <Text style={styles.subtitle}>Kelola tokomu di sini.</Text>
        </View>

        <TouchableOpacity style={styles.logout} onPress={handleLogout}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </View>

      {/* TOMBOL KEMBALI KE HOME */}

      <TouchableOpacity style={styles.homeButton} onPress={handleBackHome}>
        <Text style={styles.homeButtonText}>← Kembali ke Halaman Utama</Text>
      </TouchableOpacity>

      {/* PROFIL SELLER */}

      <View style={styles.profile}>
        <Text style={styles.profileLabel}>Akun Penjual</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.role}>ROLE: SELLER</Text>
      </View>

      {/* RINGKASAN TOKO */}

      <Text style={styles.sectionTitle}>Ringkasan Toko</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#4F6F52" />
      ) : (
        <View style={styles.stats}>
          <View style={styles.card}>
            <Text style={styles.icon}>👕</Text>
            <Text style={styles.number}>{products.length}</Text>
            <Text style={styles.cardLabel}>Produk Saya</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.icon}>📦</Text>
            <Text style={styles.number}>{orders.length}</Text>
            <Text style={styles.cardLabel}>Pesanan Masuk</Text>
          </View>
        </View>
      )}

      {/* PRODUK SAYA */}

      <Text style={styles.sectionTitle}>Produk Saya</Text>

      {!loading && products.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Belum ada produk yang terhubung dengan akun ini.
          </Text>
        </View>
      ) : (
        !loading &&
        products.map((product) => (
          <View key={product.id} style={styles.item}>
            <Text style={styles.itemTitle}>{product.name}</Text>
            <Text style={styles.itemDescription}>
              Rp {Number(product.price).toLocaleString("id-ID")}
            </Text>
          </View>
        ))
      )}

      {/* PESANAN MASUK */}

      <Text style={styles.sectionTitle}>Pesanan Masuk</Text>

      {!loading && orders.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Belum ada pesanan masuk.</Text>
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

      {/* REFRESH DATA */}

      <TouchableOpacity style={styles.refresh} onPress={loadSellerData}>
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

  stats: {
    flexDirection: "row",
    gap: 12,
  },

  card: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4E8E2",
  },

  icon: {
    fontSize: 25,
  },

  number: {
    fontSize: 25,
    fontWeight: "900",
    color: "#4F6F52",
    marginTop: 8,
  },

  cardLabel: {
    fontSize: 12,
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
});
