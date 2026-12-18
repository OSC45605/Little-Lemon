import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import * as SQLite from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const API_URL =
  "https://raw.githubusercontent.com/Meta-Mobile-Developer-PC/Working-With-Data-API/main/capstone.json";
const PROFILE_KEY = "profileData";

type MenuItem = {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
};

type ProfileData = {
  avatar: string | null;
  firstName: string;
  lastName: string;
};

export default function Home({ navigation }: { navigation: any }) {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileData>({
    avatar: null,
    firstName: "",
    lastName: "",
  });

  useFocusEffect(
    useCallback(() => {
      const loadProfile = async () => {
        try {
          const raw = await AsyncStorage.getItem(PROFILE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            setProfile({
              avatar: parsed.avatar ?? null,
              firstName: parsed.firstName ?? "",
              lastName: parsed.lastName ?? "",
            });
          }
        } catch (error) {
          console.error("Could not load profile:", error);
        }
      };
      loadProfile();
    }, []),
  );

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const db = await SQLite.openDatabaseAsync("little_lemon");
        await db.execAsync(
          "CREATE TABLE IF NOT EXISTS menu (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, price REAL, description TEXT, image TEXT, category TEXT);",
        );

        const storedItems = await db.getAllAsync<any>("SELECT * FROM menu;");

        if (storedItems.length > 0) {
          setMenu(
            storedItems.map((item) => ({ ...item, id: String(item.id) })),
          );
        } else {
          const response = await fetch(API_URL);
          const json = await response.json();

          for (const item of json.menu) {
            await db.runAsync(
              "INSERT INTO menu (name, price, description, image, category) VALUES (?, ?, ?, ?, ?);",
              [
                item.name,
                item.price,
                item.description,
                item.image,
                item.category ?? "",
              ],
            );
          }

          const newItems = await db.getAllAsync<any>("SELECT * FROM menu;");
          setMenu(newItems.map((item) => ({ ...item, id: String(item.id) })));
        }
      } catch (error) {
        console.log("SQLite feil:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMenu();
  }, []);

  const initials = `${profile.firstName.trim().charAt(0)}${profile.lastName
    .trim()
    .charAt(0)}`.toUpperCase();

  const renderMenuItem = ({ item }: { item: MenuItem }) => (
    <View style={styles.menuItem}>
      <View style={styles.menuTextContainer}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.itemPrice}>${Number(item.price).toFixed(2)}</Text>
      </View>
      <Image
        source={{
          uri: `https://github.com/Meta-Mobile-Developer-PC/Working-With-Data-API/blob/main/images/${item.image}?raw=true`,
        }}
        style={styles.itemImage}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <View style={styles.brandRow}>
          <Image
            source={require("../assets/images/little-lemon-logo_2.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.brandText}>LITTLE LEMON</Text>
        </View>

        <Pressable
          style={styles.avatarButton}
          onPress={() => navigation.navigate("Profile")}
        >
          {profile.avatar ? (
            <Image
              source={{ uri: profile.avatar }}
              style={styles.avatarImage}
            />
          ) : (
            <View style={styles.initialsCircle}>
              <Text style={styles.initialsText}>{initials || "?"}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color="#495E57" style={styles.loader} />
      ) : (
        <FlatList
          data={menu}
          keyExtractor={(item) => item.id}
          renderItem={renderMenuItem}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EDEFEE",
  },
  headerSpacer: {
    width: 40,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logo: {
    width: 28,
    height: 36,
  },
  brandText: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 2,
    color: "#495E57",
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  initialsCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#62D6C4",
    alignItems: "center",
    justifyContent: "center",
  },
  initialsText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },
  loader: {
    marginTop: 40,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    gap: 12,
  },
  menuTextContainer: {
    flex: 1,
    gap: 6,
  },
  itemName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333333",
  },
  itemDescription: {
    fontSize: 14,
    color: "#495E57",
    lineHeight: 20,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#495E57",
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  separator: {
    height: 1,
    backgroundColor: "#EDEFEE",
  },
});
