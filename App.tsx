import React, { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet, StatusBar } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./src/navigation/RootNavigator";
import { useAuthStore } from "./src/store/authStore";

const linking = {
  prefixes: ["splitsmart://"],
  config: {
    screens: {
      InviteActivate: "invite",
    },
  },
};

export default function App() {
  const isLoading = useAuthStore((s) => s.isLoading);
  const loadToken = useAuthStore((s) => s.loadToken);

  useEffect(() => {
    loadToken();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.splash}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color="#5B67CA" />
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking}>
      <StatusBar barStyle="light-content" />
      <RootNavigator />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: "#F8F9FD",
    justifyContent: "center",
    alignItems: "center",
  },
});
