import * as Notifications from "expo-notifications";
import { Stack, usePathname, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform } from "react-native";

import { AuthProvider, useAuth } from "@/context/AuthContext";
import { FavoritesProvider } from "@/context/FavoritesContext";

function RouteGuard() {
  const { session, role, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  // Menerima respons notifikasi hanya di Android/iOS
  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    const handleNotificationResponse = (
      response: Notifications.NotificationResponse,
    ) => {
      const data = response.notification.request.content.data;
      const destination = data?.route ?? data?.url;

      if (
        typeof destination === "string" &&
        destination.startsWith("/") &&
        !destination.startsWith("//")
      ) {
        router.push(destination as any);
      } else {
        router.push("/buyer" as any);
      }
    };

    const subscription = Notifications.addNotificationResponseReceivedListener(
      handleNotificationResponse,
    );

    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (response) {
          handleNotificationResponse(response);
        }
      })
      .catch((error) => {
        console.warn("Gagal membaca respons notifikasi:", error);
      });

    return () => {
      subscription.remove();
    };
  }, [router]);

  // Proteksi halaman berdasarkan autentikasi dan role
  useEffect(() => {
    if (loading) return;

    const isAuthRoute = pathname === "/login" || pathname === "/register";

    if (!session) {
      if (!isAuthRoute) {
        router.replace("/login" as any);
      }
      return;
    }

    if (!role) return;

    let dashboard = "/buyer";

    if (role === "admin") dashboard = "/admin";
    if (role === "seller") dashboard = "/seller";

    if (isAuthRoute) {
      router.replace(dashboard as any);
      return;
    }

    const isWrongDashboard =
      (pathname === "/admin" && role !== "admin") ||
      (pathname === "/seller" && role !== "seller") ||
      (pathname === "/buyer" && role !== "buyer");

    if (isWrongDashboard) {
      router.replace(dashboard as any);
    }
  }, [session, role, loading, pathname, router]);

  if (loading) return null;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#F7F3EC" },
        headerTintColor: "#26382D",
        headerTitleStyle: { fontWeight: "800" },
        contentStyle: { backgroundColor: "#F7F3EC" },
        headerBackTitle: "Kembali",
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: "Thrifting", headerShown: false }}
      />
      <Stack.Screen
        name="login"
        options={{ title: "Login", headerShown: false }}
      />
      <Stack.Screen
        name="register"
        options={{ title: "Register", headerShown: false }}
      />
      <Stack.Screen
        name="admin"
        options={{ title: "Dashboard Admin", headerShown: false }}
      />
      <Stack.Screen
        name="seller"
        options={{ title: "Dashboard Seller", headerShown: false }}
      />
      <Stack.Screen
        name="buyer"
        options={{ title: "Dashboard Buyer", headerShown: false }}
      />
      <Stack.Screen name="favorites" options={{ title: "Produk Favorit" }} />
      <Stack.Screen
        name="notifications"
        options={{ title: "Demo Notifikasi" }}
      />
      <Stack.Screen
        name="notification-test"
        options={{ title: "Pengujian Notifikasi" }}
      />
      <Stack.Screen name="location" options={{ title: "Lokasi Pengiriman" }} />
      <Stack.Screen name="product/[id]" options={{ title: "Detail Produk" }} />
      <Stack.Screen
        name="docs/index"
        options={{ title: "Panduan Thrifting" }}
      />
      <Stack.Screen name="docs/[...slug]" options={{ title: "Dokumentasi" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <StatusBar style="dark" />
        <RouteGuard />
      </FavoritesProvider>
    </AuthProvider>
  );
}
