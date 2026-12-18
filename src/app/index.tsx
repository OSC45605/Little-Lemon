import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import HomeScreen from "../../screens/Home";
import OnboardingScreen from "../../screens/Onboarding";
import ProfileScreen from "../../screens/Profile";
import SplashScreen from "../../screens/SplashScreen";

const Stack = createNativeStackNavigator();
const ONBOARDING_KEY = "isOnboardingCompleted";
export const PROFILE_KEY = "profileData";

export default function App() {
  const [state, setState] = useState({
    isLoading: true,
    isOnboardingCompleted: false,
  });

  useEffect(() => {
    const loadOnboardingStatus = async () => {
      try {
        const storedValue = await AsyncStorage.getItem(ONBOARDING_KEY);
        setState({
          isLoading: false,
          isOnboardingCompleted: storedValue === "true",
        });
      } catch {
        setState({
          isLoading: false,
          isOnboardingCompleted: false,
        });
      }
    };

    loadOnboardingStatus();
  }, []);

  const completeOnboarding = async ({
    firstName,
    email,
  }: {
    firstName: string;
    email: string;
  }) => {
    try {
      await AsyncStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          avatar: null,
          firstName,
          lastName: "",
          email,
          phoneNumber: "",
          notifications: {
            orderStatuses: true,
            passwordChanges: true,
            specialOffers: true,
            newsletter: true,
          },
        }),
      );
      await AsyncStorage.setItem(ONBOARDING_KEY, "true");
      setState({
        isLoading: false,
        isOnboardingCompleted: true,
      });
    } catch (error) {
      console.error("Could not save onboarding status:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear();
      setState({
        isLoading: false,
        isOnboardingCompleted: false,
      });
    } catch (error) {
      console.error("Could not clear storage:", error);
    }
  };

  if (state.isLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {state.isOnboardingCompleted ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Profile">
              {(props) => <ProfileScreen {...props} onLogout={handleLogout} />}
            </Stack.Screen>
          </>
        ) : (
          <Stack.Screen name="Onboarding">
            {(props) => (
              <OnboardingScreen
                {...props}
                onCompleteOnboarding={completeOnboarding}
              />
            )}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
