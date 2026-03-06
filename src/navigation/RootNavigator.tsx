import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types";
import { useAuthStore } from "../store/authStore";

import LoginScreen from "../screens/LoginScreen";
import AppNavigator from "./AppNavigator";
import InviteActivateScreen from "../screens/InviteActivateScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const token = useAuthStore((s) => s.token);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {token ? (
        <>
          <Stack.Screen name="App" component={AppNavigator} />
          <Stack.Screen
            name="InviteActivate"
            component={InviteActivateScreen}
            options={{ presentation: "modal" }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen
            name="InviteActivate"
            component={InviteActivateScreen}
            options={{ presentation: "modal" }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
