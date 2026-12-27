import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useAuth } from "../context/AuthContext";
import { supabase } from "../src/services/supabase";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  condition: string;
  size: string;
  image: string | null;
  emoji: string | null;
  is_available: boolean;
};

const read = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] || "" : value || "";

const rupiah = (value: number) => "Rp" + value.toLocaleString("id-ID");

const methods = ["COD", "Transfer Bank", "E-Wallet"] as const;
type PaymentMethod = (typeof methods)[number];

export default function CheckoutScreen() {
  const router = useRouter();
  const { user, role, loading: authLoading } = useAuth();

  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const productId = read(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("COD");
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadProduct = async () => {
      if (authLoading) return;

      if (!user) {
        setErrorMessage("Silakan login terlebih dahulu.");
        setLoadingProduct(false);
        return;
      }

      if (role !== "buyer") {
        setErrorMessage("Checkout hanya dapat dilakukan oleh Buyer.");
        setLoadingProduct(false);
        return;
      }

      if (!productId) {
        setErrorMessage("ID produk tidak ditemukan.");
        setLoadingProduct(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("products")
          .select(
            "id, name, category, price, condition, size, image, emoji, is_available",
          )
          .eq("id", productId)
          .single();

        if (error) throw error;

        if (mounted) {
          setProduct({
            ...data,
            price: Number(data.price),
          } as Product);
        }
      } catch (error: any) {
        if (mounted) {
          setErrorMessage(
            error?.message || "Gagal mengambil informasi produk.",
          );
        }
      } finally {
        if (mounted) setLoadingProduct(false);
      }
    };

    loadProduct();

    return () => {
      mounted = false;
    };
  }, [productId, user?.id, role, authLoading]);

  const handleCheckout = async () => {
    if (!user || role !== "buyer") {
      Alert.alert("Akses Ditolak", "Checkout hanya untuk Buyer.");
      return;
    }

    if (!product || !product.is_available || saving) return;

    setSaving(true);

    try {
      const { data, error } = await supabase.rpc("create_order", {
        p_product_id: product.id,
        p_payment_method: payment,
      });

      if (error) throw error;

      if (data === null || data === undefined) {
        throw new Error("Pesanan tidak berhasil dibuat.");
      }

      setSuccessOrderId(String(data));
    } catch (error: any) {
      Alert.alert(
        "Checkout Gagal",
        error?.message || "Terjadi kesalahan saat menyimpan pesanan.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loadingProduct) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#314D38" />
        <Text style={styles.muted}>Memuat informasi produk...</Text>
      </View>
    );
  }

  if (successOrderId && product) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.successContent}
      >
        <View style={styles.successIcon}>
          <Text style={styles.checkmark}>✓</Text>
        </View>

        <Text style={styles.successTitle}>Pesanan Berhasil!</Text>
        <Text style={styles.successSubtitle}>
          Terima kasih sudah berbelanja di Thriftly. Pesananmu berhasil dibuat.
        </Text>

        <View style={styles.successCard}>
          <Text style={styles.orderLabel}>NOMOR PESANAN</Text>
          <Text style={styles.orderNumber}>#{successOrderId}</Text>

          <View style={styles.line} />

          <View style={styles.successRow}>
            <Text style={styles.muted}>Produk</Text>
            <Text style={styles.successValue}>{product.name}</Text>
          </View>

          <View style={styles.successRow}>
            <Text style={styles.muted}>Metode pembayaran</Text>
            <Text style={styles.successValue}>{payment}</Text>
          </View>

          <View style={styles.successRow}>
            <Text style={styles.muted}>Status pesanan</Text>
            <Text style={styles.pending}>Menunggu (Pending)</Text>
          </View>

          <View style={styles.line} />

          <View style={styles.successRow}>
            <Text style={styles.total}>Total pembayaran</Text>
            <Text style={styles.total}>{rupiah(product.price)}</Text>
          </View>
        </View>

        <Text style={styles.successNote}>
          Pesanan telah tersimpan. Silakan cek riwayat pesananmu di dashboard
          Buyer.
        </Text>

        <Pressable
          style={styles.confirm}
          onPress={() => router.replace("/buyer")}
        >
          <Text style={styles.confirmText}>Kembali ke Dashboard Buyer</Text>
        </Pressable>
      </ScrollView>
    );
  }

  if (errorMessage || !product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Checkout Tidak Tersedia</Text>
        <Text style={styles.muted}>
          {errorMessage || "Produk tidak ditemukan."}
        </Text>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Kembali</Text>
        </Pressable>
      </View>
    );
  }

  const available = product.is_available;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 25 }} />
      </View>

      <Text style={styles.heading}>Ringkasan Produk</Text>

      <View style={styles.card}>
        {product.image ? (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.image}>
            <Text style={{ fontSize: 48 }}>{product.emoji || "👕"}</Text>
          </View>
        )}

        <View style={{ flex: 1 }}>
          <Text style={styles.category}>{product.category?.toUpperCase()}</Text>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>{rupiah(product.price)}</Text>
          <Text style={styles.muted}>
            {product.condition} · Ukuran {product.size}
          </Text>
        </View>
      </View>

      <Text style={styles.heading}>Jumlah Produk</Text>

      <View style={styles.cardRow}>
        <Text style={styles.muted}>Jumlah barang</Text>
        <Text style={styles.fixedQuantity}>1 barang</Text>
      </View>

      <Text style={styles.heading}>Metode Pembayaran</Text>

      {methods.map((method) => (
        <Pressable
          key={method}
          style={[styles.method, payment === method && styles.selected]}
          onPress={() => setPayment(method)}
        >
          <Text style={styles.methodText}>
            {payment === method ? "◉" : "○"} {method}
          </Text>
        </Pressable>
      ))}

      <Text style={styles.heading}>Rincian Pembayaran</Text>

      <View style={styles.cardColumn}>
        <View style={styles.cardRow}>
          <Text style={styles.muted}>Harga produk</Text>
          <Text style={styles.muted}>{rupiah(product.price)}</Text>
        </View>

        <View style={styles.cardRow}>
          <Text style={styles.muted}>Jumlah</Text>
          <Text style={styles.muted}>1 barang</Text>
        </View>

        <View style={styles.line} />

        <View style={styles.cardRow}>
          <Text style={styles.total}>Total</Text>
          <Text style={styles.total}>{rupiah(product.price)}</Text>
        </View>
      </View>

      {!available && (
        <Text style={styles.unavailable}>Produk ini sudah tidak tersedia.</Text>
      )}

      <Pressable
        style={[styles.confirm, (!available || saving) && styles.disabled]}
        disabled={!available || saving}
        onPress={handleCheckout}
      >
        {saving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.confirmText}>
            {available ? "Konfirmasi Pesanan" : "Produk Tidak Tersedia"}
          </Text>
        )}
      </Pressable>

      <Text style={styles.note}>
        Pesanan disimpan dengan status Pending. Transfer Bank dan E-Wallet masih
        berupa simulasi pilihan metode pembayaran, bukan transaksi nyata.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7F2",
  },
  content: {
    padding: 20,
    paddingBottom: 45,
  },
  center: {
    flex: 1,
    backgroundColor: "#F8F7F2",
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  back: {
    fontSize: 38,
    color: "#314D38",
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#252525",
  },
  heading: {
    fontSize: 16,
    fontWeight: "800",
    color: "#252525",
    marginTop: 17,
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 13,
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  image: {
    width: 100,
    height: 110,
    borderRadius: 12,
    backgroundColor: "#F0EEE5",
    alignItems: "center",
    justifyContent: "center",
  },
  category: {
    fontSize: 10,
    color: "#78936F",
    fontWeight: "800",
  },
  name: {
    fontSize: 16,
    fontWeight: "800",
    color: "#252525",
    marginTop: 5,
  },
  price: {
    fontSize: 16,
    fontWeight: "900",
    color: "#314D38",
    marginTop: 7,
  },
  muted: {
    fontSize: 13,
    color: "#777777",
    textAlign: "center",
  },
  cardRow: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fixedQuantity: {
    fontSize: 14,
    fontWeight: "800",
    color: "#314D38",
  },
  method: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 9,
    borderWidth: 1,
    borderColor: "#E9E7DF",
  },
  selected: {
    borderColor: "#314D38",
    backgroundColor: "#F0F4ED",
  },
  methodText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333333",
  },
  cardColumn: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 15,
    gap: 13,
  },
  line: {
    height: 1,
    backgroundColor: "#EEEEEE",
    marginVertical: 12,
  },
  total: {
    fontSize: 16,
    fontWeight: "900",
    color: "#314D38",
  },
  confirm: {
    backgroundColor: "#314D38",
    padding: 17,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 22,
  },
  confirmText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    textAlign: "center",
  },
  disabled: {
    opacity: 0.5,
  },
  note: {
    fontSize: 11,
    color: "#888888",
    textAlign: "center",
    lineHeight: 17,
    marginTop: 13,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#252525",
  },
  backButton: {
    backgroundColor: "#314D38",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 10,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  unavailable: {
    color: "#B54747",
    fontSize: 13,
    marginTop: 15,
    textAlign: "center",
  },
  successContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    paddingBottom: 40,
  },
  successIcon: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "#E3EDE0",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 20,
  },
  checkmark: {
    color: "#314D38",
    fontSize: 46,
    fontWeight: "800",
  },
  successTitle: {
    color: "#314D38",
    fontSize: 25,
    fontWeight: "900",
    textAlign: "center",
  },
  successSubtitle: {
    color: "#777777",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 9,
    marginBottom: 25,
  },
  successCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
  },
  orderLabel: {
    fontSize: 10,
    color: "#888888",
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 1,
  },
  orderNumber: {
    fontSize: 23,
    fontWeight: "900",
    color: "#314D38",
    textAlign: "center",
    marginTop: 7,
  },
  successRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginVertical: 8,
  },
  successValue: {
    fontSize: 13,
    color: "#333333",
    fontWeight: "700",
    textAlign: "right",
    flexShrink: 1,
  },
  pending: {
    fontSize: 12,
    color: "#A47727",
    fontWeight: "800",
  },
  successNote: {
    color: "#777777",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 18,
  },
});
