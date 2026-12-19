import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useAuth } from "@/context/AuthContext";

import ProductCard from "@/components/ProductCard";
import { categories, fallbackProducts } from "@/data/products";
import { getProductsFromSupabase } from "@/services/productDbService";
import { getThriftProducts } from "@/services/productService";
import type { ProductCategory, ThriftProduct } from "@/types/product";

export default function HomeScreen() {
  const router = useRouter();
  const { signOut, user, role } = useAuth();

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    const { error } = await signOut();

    if (error) {
      console.log("Logout gagal:", error.message);
      return;
    }

    router.replace("/login" as any);
  };

  // =====================================================
  // MENUJU DASHBOARD SESUAI ROLE
  // =====================================================

  const handleDashboard = () => {
    if (role === "admin") {
      router.push("/admin" as any);
    } else if (role === "seller") {
      router.push("/seller" as any);
    } else if (role === "buyer") {
      router.push("/buyer" as any);
    }
  };

  // =====================================================
  // STATE
  // =====================================================

  const [products, setProducts] = useState<ThriftProduct[]>(fallbackProducts);

  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | ProductCategory
  >("Semua");

  const [searchText, setSearchText] = useState("");

  const [loading, setLoading] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // =====================================================
  // LOAD DATA
  // =====================================================

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const supabaseProducts = await getProductsFromSupabase();

      if (supabaseProducts.length > 0) {
        console.log(
          "SELECT Supabase berhasil:",
          supabaseProducts.length,
          "produk",
        );

        setProducts(supabaseProducts);
        return;
      }

      console.log("Supabase kosong. Mengambil data dari API...");

      const apiProducts = await getThriftProducts();

      if (Array.isArray(apiProducts) && apiProducts.length > 0) {
        setProducts(apiProducts);
        setError("Supabase kosong. Menampilkan produk dari API.");
      } else {
        setProducts([...fallbackProducts]);
        setError("Data tidak tersedia. Menampilkan produk lokal.");
      }
    } catch (error) {
      console.log("Supabase SELECT gagal:", error);

      try {
        const apiProducts = await getThriftProducts();

        if (Array.isArray(apiProducts) && apiProducts.length > 0) {
          setProducts(apiProducts);
          setError("Supabase gagal. Menampilkan produk dari API.");
        } else {
          setProducts([...fallbackProducts]);
          setError("Data tidak tersedia. Menampilkan produk lokal.");
        }
      } catch (apiError) {
        console.log("API juga gagal:", apiError);

        setProducts([...fallbackProducts]);
        setError("Supabase dan API gagal. Menampilkan produk lokal.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD PERTAMA KALI
  // =====================================================

  useEffect(() => {
    loadProducts();
  }, []);

  // =====================================================
  // REFRESH
  // =====================================================

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      setError("");

      const supabaseProducts = await getProductsFromSupabase();

      if (supabaseProducts.length > 0) {
        console.log(
          "Refresh Supabase berhasil:",
          supabaseProducts.length,
          "produk",
        );

        setProducts(supabaseProducts);
        return;
      }

      const apiProducts = await getThriftProducts();

      if (Array.isArray(apiProducts) && apiProducts.length > 0) {
        setProducts(apiProducts);
        setError("Supabase kosong. Menampilkan produk dari API.");
      } else {
        setProducts([...fallbackProducts]);
        setError("Refresh gagal. Menampilkan produk lokal.");
      }
    } catch (error) {
      console.log("Refresh Supabase gagal:", error);

      try {
        const apiProducts = await getThriftProducts();

        if (Array.isArray(apiProducts) && apiProducts.length > 0) {
          setProducts(apiProducts);
          setError("Supabase gagal. Menampilkan produk dari API.");
        } else {
          setProducts([...fallbackProducts]);
          setError("Refresh gagal. Menampilkan produk lokal.");
        }
      } catch (apiError) {
        console.log("Refresh API juga gagal:", apiError);

        setProducts([...fallbackProducts]);
        setError("Refresh gagal. Menampilkan produk lokal.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  // =====================================================
  // FILTER
  // =====================================================

  const visibleProducts = useMemo(() => {
    const safeProducts: ThriftProduct[] = Array.isArray(products)
      ? products
      : fallbackProducts;

    const normalizedSearch = searchText.trim().toLowerCase();

    return safeProducts.filter((product) => {
      const productName = String(product.name ?? "").toLowerCase();

      const productCategory = String(product.category ?? "").toLowerCase();

      const productColor = String(product.color ?? "").toLowerCase();

      const matchesSearch =
        productName.includes(normalizedSearch) ||
        productCategory.includes(normalizedSearch) ||
        productColor.includes(normalizedSearch);

      const matchesCategory =
        selectedCategory === "Semua" || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchText, selectedCategory]);

  // =====================================================
  // DETAIL PRODUK
  // =====================================================

  const handleProductPress = (product: ThriftProduct) => {
    router.push({
      pathname: "/product/[id]",
      params: {
        id: product.id,
      },
    });
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading && products.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F6F52" />
        <Text style={styles.loadingText}>Memuat produk...</Text>
      </View>
    );
  }

  // =====================================================
  // TAMPILAN UTAMA
  // =====================================================

  return (
    <View style={styles.container}>
      <FlatList
        data={visibleProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#4F6F52"]}
          />
        }
        // =================================================
        // HEADER
        // =================================================

        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={styles.logo}>THRIFTING</Text>

                <Text style={styles.title}>Temukan Fashion</Text>

                <Text style={styles.subtitle}>
                  Barang thrift pilihan untuk gaya kamu.
                </Text>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  style={styles.favoriteButton}
                  onPress={() => router.push("/favorites")}
                >
                  <Text style={styles.favoriteIcon}>♡</Text>
                </Pressable>

                <Pressable style={styles.logoutButton} onPress={handleLogout}>
                  <Text style={styles.logoutText}>Keluar</Text>
                </Pressable>
              </View>
            </View>
            {/* DASHBOARD SESUAI ROLE */}
            {user && role && (
              <Pressable
                style={styles.dashboardButton}
                onPress={handleDashboard}
              >
                <Text style={styles.dashboardButtonText}>
                  ☰ Dashboard {role.toUpperCase()}
                </Text>
              </Pressable>
            )}

            {/* MENU NOTIFIKASI */}
            <Pressable
              style={styles.dashboardButton}
              onPress={() => router.push("/notification-test" as any)}
            >
              <Text style={styles.dashboardButtonText}>
                🔔 Pengujian Notifikasi
              </Text>
            </Pressable>

            {/* SEARCH */}
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>🔍</Text>

              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Cari produk..."
                placeholderTextColor="#8A918B"
                style={styles.searchInput}
              />
            </View>
            {/* KATEGORI */}
            <Text style={styles.sectionTitle}>Kategori</Text>
            <FlatList
              horizontal
              data={categories}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
              renderItem={({ item }) => {
                const isActive = selectedCategory === item;

                return (
                  <Pressable
                    onPress={() => setSelectedCategory(item)}
                    style={[
                      styles.categoryButton,
                      isActive && styles.categoryButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        isActive && styles.categoryTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              }}
            />
            {/* INFO */}
            {error !== "" && (
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>{error}</Text>
              </View>
            )}
            {/* JUMLAH PRODUK */}
            <View style={styles.resultRow}>
              <Text style={styles.sectionTitle}>Produk Pilihan</Text>

              <Text style={styles.countText}>
                {visibleProducts.length} produk
              </Text>
            </View>
          </View>
        }
        // =================================================
        // PRODUCT CARD
        // =================================================

        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <ProductCard product={item} />
          </View>
        )}
        // =================================================
        // KALAU PRODUK KOSONG
        // =================================================

        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🛍️</Text>

            <Text style={styles.emptyTitle}>Produk tidak ditemukan</Text>

            <Text style={styles.emptyText}>
              Coba cari dengan kata lain atau pilih kategori Semua.
            </Text>

            <Pressable
              style={styles.resetButton}
              onPress={() => {
                setSearchText("");
                setSelectedCategory("Semua");
              }}
            >
              <Text style={styles.resetText}>Reset Filter</Text>
            </Pressable>
          </View>
        }
        // =================================================
        // FOOTER
        // =================================================

        ListFooterComponent={
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Thrifting • Fashion lebih hemat ♻️
            </Text>
          </View>
        }
      />
    </View>
  );
}

// =======================================================
// STYLE
// =======================================================

const styles = StyleSheet.create({
  //BARU
  aboutButton: {
    backgroundColor: "#E8EDE5",
    padding: 12,
    borderRadius: 12,
    marginBottom: 18,
    alignItems: "center",
  },

  aboutButtonText: {
    color: "#4F6F52",
    fontSize: 14,
    fontWeight: "bold",
  },

  //tombol calendar baru

  calendarButton: {
    backgroundColor: "#4F6F52",
    padding: 12,
    borderRadius: 12,
    marginBottom: 18,
    alignItems: "center",
  },

  documentButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  container: {
    flex: 1,
    backgroundColor: "#F7F8F5",
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },

  columnWrapper: {
    justifyContent: "space-between",
  },

  cardWrapper: {
    width: "48%",
    marginBottom: 16,
  },

  // HEADER

  header: {
    paddingTop: 38,
    paddingBottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  headerText: {
    flex: 1,
    paddingRight: 10,
  },

  logo: {
    fontSize: 12,
    fontWeight: "900",
    color: "#4F6F52",
    letterSpacing: 2,
    marginBottom: 7,
  },

  title: {
    fontSize: 27,
    fontWeight: "900",
    color: "#26382A",
  },

  subtitle: {
    fontSize: 13,
    color: "#707870",
    marginTop: 5,
  },

  // TOMBOL KANAN

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },

  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E8EDE5",
    justifyContent: "center",
    alignItems: "center",
  },

  favoriteIcon: {
    fontSize: 27,
    color: "#4F6F52",
  },

  logoutButton: {
    backgroundColor: "#26382A",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },

  logoutText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },

  // DASHBOARD BUTTON

  dashboardButton: {
    backgroundColor: "#4F6F52",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 13,
    marginBottom: 18,
    alignItems: "center",
  },

  dashboardButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  // SEARCH

  searchBox: {
    height: 50,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "#E4E8E2",
  },

  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#26382A",
  },

  // KATEGORI

  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#26382A",
  },

  categoryList: {
    paddingVertical: 13,
    gap: 8,
  },

  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: "#E8EDE5",
  },

  categoryButtonActive: {
    backgroundColor: "#4F6F52",
  },

  categoryText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#59625B",
  },

  categoryTextActive: {
    color: "#FFFFFF",
  },

  // INFO

  infoBox: {
    backgroundColor: "#FFF7E6",
    borderRadius: 12,
    padding: 11,
    marginBottom: 15,
  },

  infoText: {
    fontSize: 12,
    color: "#80652B",
  },

  // HASIL

  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  countText: {
    fontSize: 12,
    color: "#8A918B",
  },

  // LOADING

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F7F8F5",
  },

  loadingText: {
    marginTop: 12,
    color: "#59625B",
    fontSize: 14,
  },

  // EMPTY

  emptyContainer: {
    alignItems: "center",
    paddingVertical: 50,
  },

  emptyEmoji: {
    fontSize: 55,
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#26382A",
  },

  emptyText: {
    fontSize: 13,
    color: "#737A74",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 18,
  },

  resetButton: {
    backgroundColor: "#4F6F52",
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
  },

  resetText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
  },

  // FOOTER

  footer: {
    alignItems: "center",
    paddingTop: 25,
  },

  footerText: {
    color: "#9AA19B",
    fontSize: 12,
  },
});
