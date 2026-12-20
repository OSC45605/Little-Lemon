import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type FiltersProps = {
  sections: string[];
  selections: boolean[];
  onChange: (index: number) => void;
};

export default function Filters({
  sections,
  selections,
  onChange,
}: FiltersProps) {
  return (
    <View style={styles.deliverySection}>
      <Text style={styles.deliveryTitle}>ORDER FOR DELIVERY</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesScroll}
      >
        {sections.map((category, index) => {
          const isSelected = selections[index];
          return (
            <TouchableOpacity
              key={category}
              onPress={() => onChange(index)}
              style={[
                styles.categoryButton,
                isSelected && styles.categoryButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  isSelected && styles.categoryTextSelected,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  deliverySection: {
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EDEFEE",
  },
  deliveryTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#333333",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  categoryButton: {
    backgroundColor: "#EDEFEE",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  categoryButtonSelected: {
    backgroundColor: "#495E57",
  },
  categoryText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#495E57",
  },
  categoryTextSelected: {
    color: "#EDEFEE",
  },
});
