import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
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

// Importer komponentene og database-funksjonene dine:
import Filters from "../components/Filtes";
import HeroBanner from "../components/HeroBanner";
import {
  createTable,
  filterByQueryAndCategories,
  getMenuItems,
  MenuItem,
  saveMenuItems,
} from "../Database/Database";

const API_URL =
  "https://raw.githubusercontent.com/" +
  "Meta-Mobile-Developer-PC/Working-With-Data-API/main/capstone.json";

const IMAGE_BASE_URL =
  "https://raw.githubusercontent.com/" +
  "Meta-Mobile-Developer-PC/Working-With-Data-API/main/images/";

const PROFILE_KEY = "profileData";
const CATEGORIES = ["Starters", "Mains", "Desserts", "Drinks"];

type ProfileData = {
  avatar: string | null;
  firstName: string;
  lastName: string;
};

export default function Home({ navigation }: { navigation: any }) {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchBarText, setSearchBarText] = useState("");
  const [query, setQuery] = useState("");
  const [filterSelections, setFilterSelections] = useState<boolean[]>(
    CATEGORIES.map(() => false),
  );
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

  // Hent meny ved oppstart ved hjelp av funksjonene fra database.ts
  useEffect(() => {
    const loadMenu = async () => {
      try {
        await createTable();
        let storedItems = await getMenuItems();

        if (storedItems.length === 0) {
          const response = await fetch(API_URL);
          const json = await response.json();
          await saveMenuItems(json.menu);
          storedItems = await getMenuItems();
        }

        setMenu(storedItems);
      } catch (error) {
        console.log("SQLite error", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMenu();
  }, []);

  // Debounce søk med 500ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(searchBarText);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchBarText]);

  // Filtrer menyen med funksjonen fra database.ts
  useEffect(() => {
    const applyFilters = async () => {
      try {
        const activeCategories = CATEGORIES.filter((_, index) => {
          if (filterSelections.every((selected) => !selected)) {
            return true;
          }
          return filterSelections[index];
        });

        const filteredItems = await filterByQueryAndCategories(
          query,
          activeCategories,
        );
        setMenu(filteredItems);
      } catch (error) {
        console.log("Filtering error:", error);
      }
    };

    if (!isLoading) {
      applyFilters();
    }
  }, [filterSelections, query, isLoading]);

  const handleCategoryPress = (index: number) => {
    const updated = [...filterSelections];
    updated[index] = !updated[index];
    setFilterSelections(updated);
  };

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
          uri: `${IMAGE_BASE_URL}${item.image}`,
        }}
        style={styles.itemImage}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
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

      {/* Egne komponenter */}
      <HeroBanner
        searchBarText={searchBarText}
        onSearchChange={setSearchBarText}
      />

      <Filters
        sections={CATEGORIES}
        selections={filterSelections}
        onChange={handleCategoryPress}
      />

      {/* Menyliste */}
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
