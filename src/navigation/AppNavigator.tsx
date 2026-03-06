import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Text } from "react-native";
import type { AppTabParamList, HomeStackParamList } from "../types";

import DashboardScreen from "../screens/DashboardScreen";
import GroupDetailScreen from "../screens/GroupDetailScreen";
import AddExpenseScreen from "../screens/AddExpenseScreen";
import SettleScreen from "../screens/SettleScreen";
import ProfileScreen from "../screens/ProfileScreen";

// ─── Home Stack ────────────────────────────────────────────────────────────────
const HomeStack = createNativeStackNavigator<HomeStackParamList>();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Dashboard" component={DashboardScreen} />
      <HomeStack.Screen name="GroupDetail" component={GroupDetailScreen} />
      <HomeStack.Screen name="AddExpense" component={AddExpenseScreen} />
      <HomeStack.Screen name="Settle" component={SettleScreen} />
    </HomeStack.Navigator>
  );
}

// ─── Activity Placeholder ──────────────────────────────────────────────────────
function ActivityScreen() {
  return (
    <React.Fragment>
      <Text
        style={{
          flex: 1,
          textAlign: "center",
          textAlignVertical: "center",
          paddingTop: 100,
          fontSize: 18,
          color: "#7C7C8D",
        }}
      >
        Activity feed coming soon
      </Text>
    </React.Fragment>
  );
}

// ─── Bottom Tabs ───────────────────────────────────────────────────────────────
const Tab = createBottomTabNavigator<AppTabParamList>();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#5B67CA",
        tabBarInactiveTintColor: "#7C7C8D",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E8E8EE",
          borderTopWidth: 1,
          paddingBottom: 4,
          height: 56,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>🏠</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Activity"
        component={ActivityScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>📋</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>👤</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
