import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, TextInput, View } from "react-native";

type HeroBannerProps = {
  searchBarText: string;
  onSearchChange: (text: string) => void;
};

export default function HeroBanner({
  searchBarText,
  onSearchChange,
}: HeroBannerProps) {
  return (
    <View style={styles.heroSection}>
      <Text style={styles.heroTitle}>Little Lemon</Text>
      <View style={styles.heroBody}>
        <View style={styles.heroTextContainer}>
          <Text style={styles.heroSubtitle}>Chicago</Text>
          <Text style={styles.heroDescription}>
            We are a family owned Mediterranean restaurant, focused on
            traditional recipes served with a modern twist.
          </Text>
        </View>
        <Image
          source={{
            uri: "https://github.com",
          }}
          style={styles.heroImage}
        />
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#333333" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          placeholderTextColor="#495E57"
          value={searchBarText}
          onChangeText={onSearchChange}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroSection: {
    backgroundColor: "#495E57",
    padding: 16,
  },
  heroTitle: {
    fontSize: 40,
    fontWeight: "700",
    color: "#F4CE14",
    lineHeight: 42,
  },
  heroBody: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 16,
    gap: 12,
  },
  heroTextContainer: {
    flex: 1,
  },
  heroSubtitle: {
    fontSize: 26,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  heroDescription: {
    fontSize: 15,
    color: "#EDEFEE",
    lineHeight: 20,
  },
  heroImage: {
    width: 115,
    height: 125,
    borderRadius: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EDEFEE",
    borderRadius: 20,
    paddingHorizontal: 14,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#333333",
  },
});
