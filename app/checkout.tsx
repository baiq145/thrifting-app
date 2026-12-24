import React, { useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

const read = (v: string | string[] | undefined) => Array.isArray(v) ? v[0] || "" : v || "";
const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export default function CheckoutScreen() {
  const router = useRouter();
  const p = useLocalSearchParams<{
    name?: string | string[];
    price?: string | string[];
    image?: string | string[];
    emoji?: string | string[];
    category?: string | string[];
    condition?: string | string[];
    size?: string | string[];
  }>();

  const name = read(p.name);
  const price = Math.max(0, Number(read(p.price)) || 0);
  const image = read(p.image);
  const emoji = read(p.emoji);
  const [quantity, setQuantity] = useState(1);
  const [payment, setPayment] = useState("COD");

  const methods = ["COD", "Transfer Bank", "E-Wallet"];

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
        {image ? <Image source={{ uri: image }} style={styles.image} resizeMode="contain" /> :
          <View style={styles.image}><Text style={{ fontSize: 48 }}>{emoji || "👕"}</Text></View>}
        <View style={{ flex: 1 }}>
          <Text style={styles.category}>{read(p.category).toUpperCase()}</Text>
          <Text style={styles.name}>{name || "Produk"}</Text>
          <Text style={styles.price}>{rupiah(price)}</Text>
          <Text style={styles.muted}>{read(p.condition)} · Ukuran {read(p.size)}</Text>
        </View>
      </View>

      <Text style={styles.heading}>Jumlah Produk</Text>
      <View style={styles.cardRow}>
        <Text style={styles.muted}>Jumlah barang</Text>
        <View style={styles.counter}>
          <Pressable onPress={() => setQuantity(Math.max(1, quantity - 1))}>
            <Text style={styles.counterButton}>−</Text>
          </Pressable>
          <Text style={styles.name}>{quantity}</Text>
          <Pressable onPress={() => setQuantity(quantity + 1)}>
            <Text style={styles.counterButton}>+</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.heading}>Metode Pembayaran</Text>
      {methods.map((method) => (
        <Pressable key={method} style={[styles.method, payment === method && styles.selected]}
          onPress={() => setPayment(method)}>
          <Text style={styles.methodText}>{payment === method ? "◉" : "○"}  {method}</Text>
        </Pressable>
      ))}

      <Text style={styles.heading}>Rincian Pembayaran</Text>
      <View style={styles.cardColumn}>
        <View style={styles.cardRow}>
          <Text style={styles.muted}>Harga produk</Text>
          <Text style={styles.muted}>{rupiah(price)}</Text>
        </View>
        <View style={styles.cardRow}>
          <Text style={styles.muted}>Jumlah</Text>
          <Text style={styles.muted}>{quantity} barang</Text>
        </View>
        <View style={styles.line} />
        <View style={styles.cardRow}>
          <Text style={styles.total}>Total</Text>
          <Text style={styles.total}>{rupiah(price * quantity)}</Text>
        </View>
      </View>

      <Pressable style={styles.confirm} onPress={() =>
        Alert.alert("Simulasi Checkout",
          "Metode: " + payment + "\nTotal: " + rupiah(price * quantity) +
          "\n\nIni hanya simulasi. Pesanan belum disimpan dan pembayaran belum diproses.",
          [{ text: "Mengerti", onPress: () => router.back() }])}>
        <Text style={styles.confirmText}>Konfirmasi Simulasi</Text>
      </Pressable>
      <Text style={styles.note}>Demo checkout lokal. Belum terhubung ke database atau layanan pembayaran.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F7F2" },
  content: { padding: 20, paddingBottom: 45 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  back: { fontSize: 38, color: "#314D38" },
  headerTitle: { fontSize: 19, fontWeight: "800", color: "#252525" },
  heading: { fontSize: 16, fontWeight: "800", color: "#252525", marginTop: 17, marginBottom: 12 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 17, padding: 13, flexDirection: "row", gap: 14, alignItems: "center" },
  image: { width: 100, height: 110, borderRadius: 12, backgroundColor: "#F0EEE5", alignItems: "center", justifyContent: "center" },
  category: { fontSize: 10, color: "#78936F", fontWeight: "800" },
  name: { fontSize: 16, fontWeight: "800", color: "#252525", marginTop: 5 },
  price: { fontSize: 16, fontWeight: "900", color: "#314D38", marginTop: 7 },
  muted: { fontSize: 13, color: "#777777" },
  cardRow: { backgroundColor: "#FFFFFF", padding: 16, borderRadius: 15, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  counter: { flexDirection: "row", alignItems: "center", gap: 18 },
  counterButton: { fontSize: 25, fontWeight: "800", color: "#314D38" },
  method: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 16, marginBottom: 9, borderWidth: 1, borderColor: "#E9E7DF" },
  selected: { borderColor: "#314D38", backgroundColor: "#F0F4ED" },
  methodText: { fontSize: 14, fontWeight: "700", color: "#333333" },
  cardColumn: { backgroundColor: "#FFFFFF", padding: 16, borderRadius: 15, gap: 13 },
  line: { height: 1, backgroundColor: "#EEEEEE" },
  total: { fontSize: 16, fontWeight: "900", color: "#314D38" },
  confirm: { backgroundColor: "#314D38", padding: 17, borderRadius: 15, alignItems: "center", marginTop: 22 },
  confirmText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  note: { fontSize: 11, color: "#888888", textAlign: "center", lineHeight: 17, marginTop: 13 },
});
