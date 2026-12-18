import AsyncStorage from "@react-native-async-storage/async-storage";
import Checkbox from "expo-checkbox";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaskedTextInput } from "react-native-mask-text";

const PROFILE_KEY = "profileData";

type NotificationsState = {
  orderStatuses: boolean;
  passwordChanges: boolean;
  specialOffers: boolean;
  newsletter: boolean;
};

type ProfileData = {
  avatar: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  notifications: NotificationsState;
};

type ProfileProps = {
  onLogout: () => void;
  navigation: any;
};

const DEFAULT_PROFILE: ProfileData = {
  avatar: null,
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  notifications: {
    orderStatuses: true,
    passwordChanges: true,
    specialOffers: true,
    newsletter: true,
  },
};

export default function Profile({ onLogout, navigation }: ProfileProps) {
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [savedProfile, setSavedProfile] =
    useState<ProfileData>(DEFAULT_PROFILE);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const raw = await AsyncStorage.getItem(PROFILE_KEY);
        if (raw) {
          const parsed: ProfileData = {
            ...DEFAULT_PROFILE,
            ...JSON.parse(raw),
            notifications: {
              ...DEFAULT_PROFILE.notifications,
              ...(JSON.parse(raw).notifications ?? {}),
            },
          };
          setProfile(parsed);
          setSavedProfile(parsed);
        }
      } catch (error) {
        console.error("Could not load profile:", error);
      }
    };

    loadProfile();
  }, []);

  const initials = `${profile.firstName.trim().charAt(0)}${profile.lastName
    .trim()
    .charAt(0)}`.toUpperCase();

  const phoneDigits = profile.phoneNumber.replace(/\D/g, "");
  const isPhoneValid = phoneDigits.length === 0 || phoneDigits.length === 10;

  const isNameValid =
    profile.firstName.trim().length > 0 &&
    /^[a-zA-ZæøåÆØÅ\s-]+$/.test(profile.firstName);

  const isLastNameValid =
    profile.lastName.trim().length === 0 ||
    /^[a-zA-ZæøåÆØÅ\s-]+$/.test(profile.lastName);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email);
  const canSave =
    isNameValid && isLastNameValid && isEmailValid && isPhoneValid;

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission required",
        "Allow access to your photos to choose a profile picture.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setProfile((prev) => ({ ...prev, avatar: result.assets[0].uri }));
    }
  };

  const removeImage = () => {
    setProfile((prev) => ({ ...prev, avatar: null }));
  };

  const toggleNotification = (key: keyof NotificationsState) => {
    setProfile((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
  };

  const saveChanges = async () => {
    if (!canSave) {
      return;
    }
    try {
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      setSavedProfile(profile);
      Alert.alert("Saved", "Your profile changes have been saved.");
    } catch (error) {
      console.error("Could not save profile:", error);
    }
  };

  const discardChanges = () => {
    setProfile(savedProfile);
  };

  const renderAvatar = (sizeStyle: object, textStyle: object) => {
    if (profile.avatar) {
      return <Image source={{ uri: profile.avatar }} style={sizeStyle} />;
    }
    return (
      <View style={[sizeStyle, styles.initialsCircle]}>
        <Text style={textStyle}>{initials || "?"}</Text>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      {/* Header med inaktiv tilbakeknapp, logo og liten avatar */}
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backArrow}>←</Text>
        </Pressable>

        <View style={styles.brandRow}>
          <Image
            source={require("../assets/images/little-lemon-logo.png")}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <Text style={styles.brandText}>LITTLE LEMON</Text>
        </View>

        {renderAvatar(styles.headerAvatar, styles.headerInitials)}
      </View>

      <ScrollView contentContainerStyle={styles.card}>
        <Text style={styles.sectionTitle}>Personal information</Text>

        <Text style={styles.label}>Avatar</Text>
        <View style={styles.avatarRow}>
          {renderAvatar(styles.avatar, styles.avatarInitials)}

          <Pressable style={styles.primaryButton} onPress={pickImage}>
            <Text style={styles.primaryButtonText}>Change</Text>
          </Pressable>

          <Pressable style={styles.secondaryButton} onPress={removeImage}>
            <Text style={styles.secondaryButtonText}>Remove</Text>
          </Pressable>
        </View>

        <Text style={styles.label}>First name</Text>
        <TextInput
          style={styles.input}
          value={profile.firstName}
          onChangeText={(firstName) =>
            setProfile((prev) => ({ ...prev, firstName }))
          }
          placeholder="First name"
        />

        <Text style={styles.label}>Last name</Text>
        <TextInput
          style={styles.input}
          value={profile.lastName}
          onChangeText={(lastName) =>
            setProfile((prev) => ({ ...prev, lastName }))
          }
          placeholder="Last name"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={profile.email}
          onChangeText={(email) => setProfile((prev) => ({ ...prev, email }))}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Phone number</Text>
        <MaskedTextInput
          mask="(999) 999-9999"
          style={[styles.input, !isPhoneValid && styles.inputError]}
          value={profile.phoneNumber}
          onChangeText={(masked) =>
            setProfile((prev) => ({ ...prev, phoneNumber: masked }))
          }
          placeholder="(217) 555-0113"
          keyboardType="phone-pad"
        />
        {!isPhoneValid && (
          <Text style={styles.errorText}>
            Enter a valid 10-digit US phone number.
          </Text>
        )}

        <Text style={styles.sectionTitle}>Email notifications</Text>

        {(
          [
            ["orderStatuses", "Order statuses"],
            ["passwordChanges", "Password changes"],
            ["specialOffers", "Special offers"],
            ["newsletter", "Newsletter"],
          ] as [keyof NotificationsState, string][]
        ).map(([key, label]) => (
          <Pressable
            key={key}
            style={styles.checkboxRow}
            onPress={() => toggleNotification(key)}
          >
            <Checkbox
              value={profile.notifications[key]}
              onValueChange={() => toggleNotification(key)}
              color={profile.notifications[key] ? "#495E57" : undefined}
              style={styles.checkbox}
            />
            <Text style={styles.checkboxLabel}>{label}</Text>
          </Pressable>
        ))}

        <Pressable style={styles.logoutButton} onPress={onLogout}>
          <Text style={styles.logoutButtonText}>Log out</Text>
        </Pressable>

        <View style={styles.actionRow}>
          <Pressable style={styles.secondaryButton} onPress={discardChanges}>
            <Text style={styles.secondaryButtonText}>Discard changes</Text>
          </Pressable>

          <Pressable
            style={[styles.primaryButton, !canSave && styles.buttonDisabled]}
            disabled={!canSave}
            onPress={saveChanges}
          >
            <Text style={styles.primaryButtonText}>Save changes</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 52,
    paddingBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#495E57",
    alignItems: "center",
    justifyContent: "center",
  },
  backArrow: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerLogo: {
    width: 28,
    height: 28,
  },
  brandText: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 2,
    color: "#495E57",
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  headerInitials: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  card: {
    margin: 8,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#FFFFFF",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333333",
    marginTop: 8,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666666",
    marginBottom: 6,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 20,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  initialsCircle: {
    backgroundColor: "#62D6C4",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "700",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#333333",
    backgroundColor: "#FFFFFF",
    marginBottom: 16,
  },
  inputError: {
    borderColor: "#B00020",
  },
  errorText: {
    color: "#B00020",
    fontSize: 12,
    marginTop: -12,
    marginBottom: 12,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  checkbox: {
    borderRadius: 4,
  },
  checkboxLabel: {
    fontSize: 14,
    color: "#333333",
  },
  logoutButton: {
    backgroundColor: "#F4CE14",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D9B300",
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 12,
    marginBottom: 20,
  },
  logoutButtonText: {
    color: "#111111",
    fontSize: 15,
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 8,
  },
  primaryButton: {
    backgroundColor: "#495E57",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#495E57",
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: "#495E57",
    fontSize: 14,
    fontWeight: "600",
  },
  buttonDisabled: {
    backgroundColor: "#A9B2AF",
  },
});
