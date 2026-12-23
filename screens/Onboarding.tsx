import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type OnboardingProps = {
  onCompleteOnboarding: (data: { firstName: string; email: string }) => void;
};

export default function Onboarding({ onCompleteOnboarding }: OnboardingProps) {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");

  // Steg 3; validering av fornavn, ikke tomt, kun bokstaver
  const isNameValid =
    firstName.trim().length > 0 && /^[a-zA-ZæøåÆØÅ\s-]+$/.test(firstName);

  // validering av e-postformat
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // Steg 4; knapp er aktiv hvis begge input er gyldige
  const isFormValid = isNameValid && isEmailValid;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Steg 2; header med tekst og logo på høyre side */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Little Lemon</Text>
        <Image
          source={require("../assets/images/little-lemon-logo.png")} //legg inn bilde
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Hovedinnhold med tekstfelt */}
      <View style={styles.content}>
        <Text style={styles.welcomeText}>Let us get to know you</Text>

        <Text style={styles.label}>First Name</Text>
        <TextInput
          style={styles.input}
          value={firstName}
          onChangeText={setFirstName}
          placeholder="First name here"
          placeholderTextColor="#8E8E93"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email address here"
          placeholderTextColor="#8E8E93"
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      {/* steg 4; neste knapp nederst på skjermen */}
      <View style={styles.footer}>
        <Pressable
          style={[styles.button, !isFormValid && styles.buttonDisabled]}
          disabled={!isFormValid}
          onPress={() =>
            onCompleteOnboarding({
              firstName: firstName.trim(),
              email: email.trim(),
            })
          }
        >
          <Text style={styles.buttonText}>Next</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EDEFEE",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: "#DEE3E9",
    gap: 10,
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#495E57",
  },
  logo: {
    width: 40,
    height: 40,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  welcomeText: {
    fontSize: 22,
    textAlign: "center",
    marginBottom: 40,
    color: "#333333",
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: "#495E57",
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "#495E57",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
    marginBottom: 20,
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
  },
  button: {
    backgroundColor: "#495E57",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: "#A9B2AF",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});
