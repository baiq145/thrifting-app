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

import ProductCard from "@/components/ProductCard";
import { useAuth } from "@/context/AuthContext";
import { categories, fallbackProducts } from "@/data/products";
import { getProductsFromSupabase } from "@/services/productDbService";
import { getThriftProducts } from "@/services/productService";
import type { ProductCategory, ThriftProduct } from "@/types/product";

export default function HomeScreen() {
  const router = useRouter();
  const { signOut } = useAuth();

  const [products, setProducts] = useState<ThriftProduct[]>(fallbackProducts);
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | ProductCategory
  >("Semua");
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [isDark, setIsDark] = useState(false);

  const theme = {
    background: isDark ? "#151B17" : "#F7F8F5",
    surface: isDark ? "#26332A" : "#FFFFFF",
    text: isDark ? "#F1F5EF" : "#26382A",
    muted: isDark ? "#B4BDB5" : "#707870",
    border: isDark ? "#405044" : "#E4E8E2",
    green: "#4F6F52",
    softGreen: isDark ? "#344238" : "#E8EDE5",
  };

  const loadCatalog = async () => {
    const [apiResult, supabaseResult] = await Promise.allSettled([
      getThriftProducts(),
      getProductsFromSupabase(),
    ]);

    const apiProducts =
      apiResult.status === "fulfilled" && Array.isArray(apiResult.value)
        ? apiResult.value
        : [];

    const supabaseProducts =
      supabaseResult.status === "fulfilled" &&
      Array.isArray(supabaseResult.value)
        ? supabaseResult.value
        : [];

    // Produk API yang memiliki foto ditampilkan lebih dahulu.
    // Data Supabase tetap dipertahankan.
    const combined = [
      ...apiProducts.filter((item) => Boolean(item.image)),
      ...supabaseProducts,
      ...apiProducts.filter((item) => !item.image),
    ];

    const seen = new Set<string>();
    const uniqueProducts = combined.filter((item) => {
      const name = String(item.name ?? "")
        .trim()
        .toLowerCase();

      if (!name || seen.has(name)) {
        return false;
      }

      seen.add(name);
      return true;
    });

    if (uniqueProducts.length > 0) {
      setProducts(uniqueProducts);
      setError("");
    } else {
      setProducts([...fallbackProducts]);
      setError("Menggunakan produk lokal karena sumber data belum tersedia.");
    }
  };

  useEffect(() => {
    let active = true;

    const initialLoad = async () => {
      try {
        await loadCatalog();
      } catch (err) {
        console.log("Gagal memuat katalog:", err);
        if (active) {
          setProducts([...fallbackProducts]);
          setError("Data online tidak tersedia. Menampilkan produk lokal.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    initialLoad();

    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadCatalog();
    } catch (err) {
      console.log("Refresh katalog gagal:", err);
      setError("Refresh gagal. Periksa koneksi internet.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    const { error: logoutError } = await signOut();

    if (logoutError) {
      console.log("Logout gagal:", logoutError.message);
      return;
    }

    router.replace("/login" as any);
  };

  const visibleProducts = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return products.filter((product) => {
      const name = String(product.name ?? "").toLowerCase();
      const category = String(product.category ?? "").toLowerCase();
      const color = String(product.color ?? "").toLowerCase();

      const matchesSearch =
        name.includes(normalizedSearch) ||
        category.includes(normalizedSearch) ||
        color.includes(normalizedSearch);

      const matchesCategory =
        selectedCategory === "Semua" || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchText, selectedCategory]);

  if (loading) {
    return (
      <View
        style={[styles.loadingContainer, { backgroundColor: theme.background }]}
      >
        <ActivityIndicator size="large" color={theme.green} />
        <Text style={[styles.loadingText, { color: theme.muted }]}>
          Menyiapkan koleksi Thriftly...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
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
            colors={[theme.green]}
            tintColor={theme.green}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={[styles.logo, { color: theme.green }]}>
                  THRIFTLY
                </Text>
                <Text style={[styles.title, { color: theme.text }]}>
                  Temukan Fashion
                </Text>
                <Text style={[styles.subtitle, { color: theme.muted }]}>
                  Barang thrift pilihan untuk gaya kamu.
                </Text>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  style={[
                    styles.smallAction,
                    { backgroundColor: theme.softGreen },
                  ]}
                  onPress={() => setIsDark((value) => !value)}
                  accessibilityLabel="Ganti tema"
                >
                  <Text style={[styles.themeText, { color: theme.text }]}>
                    {isDark ? "LIGHT" : "DARK"}
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.iconAction,
                    { backgroundColor: theme.softGreen },
                  ]}
                  onPress={() => router.push("/favorites" as any)}
                  accessibilityLabel="Favorit"
                >
                  <Text style={[styles.favoriteIcon, { color: theme.green }]}>
                    ♡
                  </Text>
                </Pressable>

                <Pressable
                  style={[styles.logoutButton, { backgroundColor: "#26382A" }]}
                  onPress={handleLogout}
                >
                  <Text style={styles.logoutText}>Keluar</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.utilityRow}>
              <Text style={[styles.welcomeText, { color: theme.muted }]}>
                Koleksi pilihan untuk hari ini
              </Text>

              <View style={styles.utilityActions}>
                <Pressable
                  style={[
                    styles.dashboardButton,
                    {
                      backgroundColor: theme.softGreen,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => router.push("/buyer" as any)}
                  accessibilityLabel="Dashboard Buyer"
                >
                  <Text
                    style={[styles.dashboardButtonText, { color: theme.green }]}
                  >
                    Dashboard
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.notificationButton,
                    { borderColor: theme.border },
                  ]}
                  onPress={() => router.push("/notifications" as any)}
                >
                  <View style={styles.notificationDot} />
                  <Text
                    style={[styles.notificationText, { color: theme.text }]}
                  >
                    Notifikasi
                  </Text>
                </Pressable>
              </View>
            </View>

            <View
              style={[
                styles.searchBox,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Cari produk..."
                placeholderTextColor={theme.muted}
                style={[styles.searchInput, { color: theme.text }]}
              />
              {searchText.length > 0 && (
                <Pressable onPress={() => setSearchText("")}>
                  <Text style={[styles.clearSearch, { color: theme.muted }]}>
                    Hapus
                  </Text>
                </Pressable>
              )}
            </View>

            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Kategori
            </Text>

            <FlatList
              horizontal
              data={categories}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
              renderItem={({ item }) => {
                const active = selectedCategory === item;

                return (
                  <Pressable
                    onPress={() => setSelectedCategory(item)}
                    style={[
                      styles.categoryButton,
                      {
                        backgroundColor: active ? theme.green : theme.softGreen,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        { color: active ? "#FFFFFF" : theme.text },
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              }}
            />

            {error !== "" && (
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>{error}</Text>
              </View>
            )}

            <View style={styles.resultRow}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Produk Pilihan
              </Text>
              <Text style={[styles.countText, { color: theme.muted }]}>
                {visibleProducts.length} produk
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <ProductCard product={item} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              Produk tidak ditemukan
            </Text>
            <Text style={[styles.emptyText, { color: theme.muted }]}>
              Coba kata kunci lain atau pilih kategori Semua.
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
        ListFooterComponent={
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: theme.muted }]}>
              THRIFTLY | Fashion lebih bijak
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 35,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  cardWrapper: {
    width: "48%",
    marginBottom: 16,
  },
  header: {
    paddingTop: 38,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerText: {
    flex: 1,
    paddingRight: 8,
  },
  logo: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 2,
    marginBottom: 7,
  },
  title: {
    fontSize: 27,
    fontWeight: "900",
  },
  subtitle: {
    fontSize: 13,
    marginTop: 5,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  smallAction: {
    height: 38,
    paddingHorizontal: 9,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  themeText: {
    fontSize: 9,
    fontWeight: "900",
  },
  iconAction: {
    width: 38,
    height: 38,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  favoriteIcon: {
    fontSize: 25,
  },
  logoutButton: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 11,
  },
  logoutText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  utilityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  welcomeText: {
    flex: 1,
    fontSize: 11,
  },
  utilityActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dashboardButton: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderWidth: 1,
    borderRadius: 18,
  },
  dashboardButtonText: {
    fontSize: 10,
    fontWeight: "700",
  },
  notificationButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderRadius: 18,
  },
  notificationDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#4F6F52",
    marginRight: 6,
  },
  notificationText: {
    fontSize: 10,
    fontWeight: "700",
  },
  searchBox: {
    minHeight: 49,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    marginBottom: 22,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 11,
  },
  clearSearch: {
    fontSize: 11,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
  },
  categoryList: {
    paddingVertical: 13,
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 22,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: "700",
  },
  infoBox: {
    backgroundColor: "#FFF7E6",
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  infoText: {
    fontSize: 11,
    color: "#80652B",
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  countText: {
    fontSize: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "900",
  },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 7,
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
  footer: {
    alignItems: "center",
    paddingTop: 20,
  },
  footerText: {
    fontSize: 11,
  },
});
