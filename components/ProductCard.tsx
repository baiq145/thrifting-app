import { router } from "expo-router";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors } from "@/styles";
import { useFavorites } from "@/context/FavoritesContext";
import { formatRupiah } from "@/data/products";
import type { ThriftProduct } from "@/types/product";

type ProductCardProps = {
  product: ThriftProduct;
  onPress?: () => void;
};

export default function ProductCard({
  product,
  onPress,
}: ProductCardProps) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const favorite = isFavorite(product.id);

  function handlePress() {
    if (onPress) {
      onPress();
      return;
    }

    router.push({
      pathname: "/product/[id]",
      params: {
        id: product.id,
        name: product.name,
        category: product.category,
        price: String(product.price),
        condition: product.condition,
        size: product.size,
        color: product.color,
        description: product.description,
        emoji: product.emoji,
        isAvailable: String(product.isAvailable),
        image: product.image ?? "",
      },
    });
  }

  return (
    <Pressable style={styles.card} onPress={handlePress}>
      <View style={styles.imageContainer}>
        {product.image ? (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="cover"
            fadeDuration={0}
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>
              {product.category.toUpperCase()}
            </Text>
            <Text style={styles.placeholderName}>
              {product.name}
            </Text>
          </View>
        )}

        <View style={styles.conditionBadge}>
          <Text style={styles.conditionText}>
            {product.condition}
          </Text>
        </View>

        <Pressable
          style={styles.favoriteButton}
          onPress={(event) => {
            event.stopPropagation();
            toggleFavorite(product);
          }}
          accessibilityRole="button"
          accessibilityLabel={
            favorite ? "Hapus dari favorit" : "Tambah ke favorit"
          }
        >
          <Text style={favorite ? styles.favoriteActive : styles.favoriteIcon}>
            {favorite ? "♥" : "♡"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.info}>
        <Text style={styles.category} numberOfLines={1}>
          {product.category}
        </Text>

        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        <Text style={styles.price}>
          {formatRupiah(product.price)}
        </Text>

        <View style={styles.detailRow}>
          <Text style={styles.detail}>Ukuran {product.size}</Text>
          <View style={styles.separator} />
          <Text style={styles.detail} numberOfLines={1}>
            {product.color}
          </Text>
        </View>

        <View style={styles.buyLabel}>
          <Text style={styles.buyLabelText}>
            Lihat Produk
          </Text>
          <Text style={styles.arrow}>›</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  imageContainer: {
    height: 170,
    backgroundColor: "#F0F2ED",
    position: "relative",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#E9EDE5",
  },
  placeholderText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    color: "#64715F",
  },
  placeholderName: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "700",
    color: "#344333",
    textAlign: "center",
  },
  conditionBadge: {
    position: "absolute",
    bottom: 9,
    left: 9,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
  },
  conditionText: {
    color: "#344C38",
    fontSize: 9,
    fontWeight: "800",
  },
  favoriteButton: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  favoriteIcon: {
    fontSize: 22,
    color: "#344C38",
  },
  favoriteActive: {
    fontSize: 22,
    color: "#C94A55",
  },
  info: {
    padding: 12,
  },
  category: {
    fontSize: 10,
    fontWeight: "800",
    color: "#71816C",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.ink,
    lineHeight: 19,
    minHeight: 38,
    marginTop: 5,
  },
  price: {
    fontSize: 15,
    fontWeight: "900",
    color: "#344C38",
    marginTop: 9,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
  },
  detail: {
    fontSize: 10,
    color: colors.muted,
  },
  separator: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#A1AA9D",
    marginHorizontal: 7,
  },
  buyLabel: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 11,
    paddingTop: 9,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  buyLabelText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#344C38",
  },
  arrow: {
    fontSize: 19,
    color: "#344C38",
  },
});
