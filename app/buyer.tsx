import { useAuth } from "@/context/AuthContext";
import { syncOrderConditionNotification } from "@/services/notifications";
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

  const handleBackHome = () => {
    router.replace("/");
  };

  const loadBuyerData = async () => {
    if (!user) return;

    console.log("BUYER LOGIN ID:", user.id);

    setLoading(true);

    try {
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

      console.log("ORDER RESULT:", orderResult);
      syncOrderConditionNotification(orderResult.data?.length ?? 0).catch(
        (error) => {
          console.log("Gagal memperbarui notifikasi pesanan:", error);
        },
      );
    } catch (error) {
      console.log("Gagal memuat dashboard buyer:", error);
      Alert.alert("Kesalahan", "Terjadi kesalahan saat memuat data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBuyerData();
  }, [user?.id]);

  const handleLogout = async () => {
    const { error } = await signOut();

    if (error) {
      Alert.alert("Logout Gagal", error.message);
      return;
    }

    router.replace("/login");
  };

  const formatRupiah = (value: number) => {
    return `Rp ${Number(value).toLocaleString("id-ID")}`;
  };

  const getStatusStyle = (status: string) => {
    const normalized = status.toLowerCase();

    if (normalized.includes("selesai") || normalized.includes("completed")) {
      return styles.statusCompleted;
    }

    if (normalized.includes("batal") || normalized.includes("cancel")) {
      return styles.statusCancelled;
    }

    return styles.statusPending;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>THRIFTLY</Text>
          <Text style={styles.headerTitle}>Dashboard Buyer</Text>
          <Text style={styles.headerSubtitle}>
            Temukan fashion favoritmu hari ini.
          </Text>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      </View>

      {/* PROFILE CARD */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>B</Text>
        </View>

        <View style={styles.profileInfo}>
          <Text style={styles.welcomeLabel}>Selamat datang!</Text>
          <Text style={styles.email} numberOfLines={1}>
            {user?.email ?? "Pengguna"}
          </Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>BUYER ACCOUNT</Text>
          </View>
        </View>
      </View>

      {/* SUMMARY */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Ringkasan Pembelian</Text>
        <Text style={styles.sectionCaption}>Aktivitas akunmu</Text>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryIcon}>
          <Text style={styles.summaryIconText}>▤</Text>
        </View>

        <View style={styles.summaryInfo}>
          <Text style={styles.summaryLabel}>Total Pesanan Saya</Text>
          {loading ? (
            <ActivityIndicator size="small" color="#4F6F52" />
          ) : (
            <Text style={styles.summaryNumber}>{orders.length}</Text>
          )}
          <Text style={styles.summaryDescription}>
            Jumlah pesanan yang tercatat
          </Text>
        </View>
      </View>

      {/* QUICK MENU */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Menu Layanan</Text>
        <Text style={styles.sectionCaption}>Akses cepat</Text>
      </View>

      <View style={styles.menuGrid}>
        <TouchableOpacity
          style={styles.menuCard}
          onPress={() => router.push("/location" as any)}
        >
          <View style={[styles.menuIcon, { backgroundColor: "#E5EFE2" }]}>
            <Text style={styles.menuIconText}>⌖</Text>
          </View>
          <Text style={styles.menuTitle}>Lokasi</Text>
          <Text style={styles.menuDescription}>Pengiriman</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          onPress={() => router.push("/notification-test" as any)}
        >
          <View style={[styles.menuIcon, { backgroundColor: "#F8EEDB" }]}>
            <Text style={styles.menuIconText}>♧</Text>
          </View>
          <Text style={styles.menuTitle}>Notifikasi</Text>
          <Text style={styles.menuDescription}>Info terbaru</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          onPress={() => router.push("/favorites" as any)}
        >
          <View style={[styles.menuIcon, { backgroundColor: "#F6E5E3" }]}>
            <Text style={styles.menuIconText}>♡</Text>
          </View>
          <Text style={styles.menuTitle}>Favorit</Text>
          <Text style={styles.menuDescription}>Produk pilihan</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          onPress={() => router.push("/notification-test" as any)}
        >
          <View style={[styles.menuIcon, { backgroundColor: "#E5EAF5" }]}>
            <Text style={styles.menuIconText}>♧</Text>
          </View>
          <Text style={styles.menuTitle}>Push Token</Text>
          <Text style={styles.menuDescription}>Uji notifikasi</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuCard} onPress={handleBackHome}>
          <View style={[styles.menuIcon, { backgroundColor: "#E7EAF5" }]}>
            <Text style={styles.menuIconText}>⌂</Text>
          </View>
          <Text style={styles.menuTitle}>Beranda</Text>
          <Text style={styles.menuDescription}>Lihat produk</Text>
        </TouchableOpacity>
      </View>

      {/* PRODUCTS */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Produk Tersedia</Text>
        <Text style={styles.sectionCaption}>Pilihan untukmu</Text>
      </View>

      {loading ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color="#4F6F52" />
          <Text style={styles.loadingText}>Memuat produk...</Text>
        </View>
      ) : products.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>◇</Text>
          <Text style={styles.emptyTitle}>Belum Ada Produk</Text>
          <Text style={styles.emptyText}>
            Produk yang tersedia akan muncul di sini.
          </Text>
        </View>
      ) : (
        products.map((product) => (
          <View key={product.id} style={styles.productCard}>
            <View style={styles.productIcon}>
              <Text style={styles.productIconText}>◇</Text>
            </View>

            <View style={styles.productInfo}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productCategory}>{product.category}</Text>
              <Text style={styles.productPrice}>
                {formatRupiah(product.price)}
              </Text>
            </View>

            <View style={styles.availableBadge}>
              <Text style={styles.availableText}>Tersedia</Text>
            </View>
          </View>
        ))
      )}

      {/* ORDER HISTORY */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Riwayat Pesanan</Text>
        <Text style={styles.sectionCaption}>Pesanan terakhirmu</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color="#4F6F52" />
      ) : orders.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>▤</Text>
          <Text style={styles.emptyTitle}>Belum Ada Pesanan</Text>
          <Text style={styles.emptyText}>
            Riwayat pesananmu akan ditampilkan di bagian ini.
          </Text>
        </View>
      ) : (
        orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderTop}>
              <Text style={styles.orderNumber}>Pesanan #{order.id}</Text>

              <View style={[styles.statusBadge, getStatusStyle(order.status)]}>
                <Text style={styles.statusText}>{order.status}</Text>
              </View>
            </View>

            <View style={styles.orderDivider} />

            <Text style={styles.orderLabel}>Total pembayaran</Text>
            <Text style={styles.orderPrice}>
              {formatRupiah(order.total_price)}
            </Text>
          </View>
        ))
      )}

      {/* ACTIONS */}
      <TouchableOpacity
        style={styles.refreshButton}
        onPress={loadBuyerData}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.refreshText}>↻ Muat Ulang Data</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.homeButton} onPress={handleBackHome}>
        <Text style={styles.homeButtonText}>Kembali ke Beranda</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>
        THRIFTLY {"\u2022"} Temukan gaya, gunakan kembali.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7F3",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  logo: {
    color: "#4F6F52",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 3,
  },
  headerTitle: {
    color: "#26382A",
    fontSize: 26,
    fontWeight: "900",
    marginTop: 7,
  },
  headerSubtitle: {
    color: "#858C84",
    fontSize: 13,
    marginTop: 5,
  },
  logoutButton: {
    backgroundColor: "#E9EDE7",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 10,
  },
  logoutText: {
    color: "#344638",
    fontWeight: "800",
    fontSize: 12,
  },
  profileCard: {
    backgroundColor: "#304B38",
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 27,
  },
  avatar: {
    width: 53,
    height: 53,
    borderRadius: 17,
    backgroundColor: "#DCE8DA",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  avatarText: {
    color: "#304B38",
    fontSize: 24,
    fontWeight: "900",
  },
  profileInfo: {
    flex: 1,
  },
  welcomeLabel: {
    color: "#DCE8DA",
    fontSize: 12,
  },
  email: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
    marginTop: 5,
  },
  roleBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#49664D",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    marginTop: 9,
  },
  roleText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },
  sectionHeader: {
    marginBottom: 13,
    marginTop: 3,
  },
  sectionTitle: {
    color: "#26382A",
    fontSize: 18,
    fontWeight: "900",
  },
  sectionCaption: {
    color: "#929990",
    fontSize: 12,
    marginTop: 4,
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E7EBE4",
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 27,
  },
  summaryIcon: {
    width: 53,
    height: 53,
    borderRadius: 15,
    backgroundColor: "#E5EFE2",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },
  summaryIconText: {
    color: "#4F6F52",
    fontSize: 28,
    fontWeight: "800",
  },
  summaryInfo: {
    flex: 1,
  },
  summaryLabel: {
    color: "#747C74",
    fontSize: 12,
  },
  summaryNumber: {
    color: "#304B38",
    fontSize: 27,
    fontWeight: "900",
    marginTop: 2,
  },
  summaryDescription: {
    color: "#9A9F99",
    fontSize: 11,
    marginTop: 2,
  },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 27,
  },
  menuCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E7EBE4",
    padding: 15,
    marginBottom: 12,
  },
  menuIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  menuIconText: {
    color: "#304B38",
    fontSize: 25,
    fontWeight: "700",
  },
  menuTitle: {
    color: "#26382A",
    fontSize: 14,
    fontWeight: "800",
  },
  menuDescription: {
    color: "#929990",
    fontSize: 11,
    marginTop: 4,
  },
  loadingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 25,
    alignItems: "center",
    marginBottom: 12,
  },
  loadingText: {
    color: "#858C84",
    fontSize: 12,
    marginTop: 10,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E7EBE4",
    padding: 23,
    alignItems: "center",
    marginBottom: 12,
  },
  emptyIcon: {
    color: "#8CA58A",
    fontSize: 30,
    marginBottom: 8,
  },
  emptyTitle: {
    color: "#344638",
    fontSize: 14,
    fontWeight: "800",
  },
  emptyText: {
    color: "#929990",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 6,
  },
  productCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E7EBE4",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  productIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: "#EAF0E7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  productIconText: {
    color: "#4F6F52",
    fontSize: 25,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    color: "#26382A",
    fontSize: 14,
    fontWeight: "800",
  },
  productCategory: {
    color: "#929990",
    fontSize: 11,
    marginTop: 4,
  },
  productPrice: {
    color: "#4F6F52",
    fontSize: 13,
    fontWeight: "900",
    marginTop: 6,
  },
  availableBadge: {
    backgroundColor: "#E5EFE2",
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginLeft: 5,
  },
  availableText: {
    color: "#4F6F52",
    fontSize: 9,
    fontWeight: "800",
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E7EBE4",
    padding: 16,
    marginBottom: 10,
  },
  orderTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderNumber: {
    color: "#26382A",
    fontSize: 14,
    fontWeight: "800",
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
  },
  statusPending: {
    backgroundColor: "#F8EEDB",
  },
  statusCompleted: {
    backgroundColor: "#E5EFE2",
  },
  statusCancelled: {
    backgroundColor: "#F6E5E3",
  },
  statusText: {
    color: "#59625B",
    fontSize: 10,
    fontWeight: "800",
  },
  orderDivider: {
    height: 1,
    backgroundColor: "#EDF0EB",
    marginVertical: 13,
  },
  orderLabel: {
    color: "#929990",
    fontSize: 11,
  },
  orderPrice: {
    color: "#304B38",
    fontSize: 17,
    fontWeight: "900",
    marginTop: 5,
  },
  refreshButton: {
    backgroundColor: "#304B38",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 18,
  },
  refreshText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  homeButton: {
    backgroundColor: "#E5EBE2",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  homeButtonText: {
    color: "#304B38",
    fontSize: 13,
    fontWeight: "800",
  },
  footer: {
    color: "#A0A69E",
    fontSize: 11,
    textAlign: "center",
    marginTop: 25,
  },
});
