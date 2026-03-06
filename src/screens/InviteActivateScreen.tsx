import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import type { RootStackParamList } from "../types";
import { useAuthStore } from "../store/authStore";
import { activateInvite } from "../api/api";

type Route = RouteProp<RootStackParamList, "InviteActivate">;
type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function InviteActivateScreen() {
  const route = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const { token: inviteToken } = route.params;
  const { user, token: authToken, loginWithGoogle } = useAuthStore();

  const [status, setStatus] = useState<
    "loading" | "needsLogin" | "activating" | "success" | "error"
  >("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [groupId, setGroupId] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!authToken) {
      setStatus("needsLogin");
    } else {
      handleActivate();
    }
  }, [authToken]);

  const handleActivate = async () => {
    setStatus("activating");
    try {
      const result = await activateInvite(inviteToken);
      if (result.group_id) {
        setGroupId(result.group_id);
      }
      setStatus("success");
    } catch (e: any) {
      setErrorMsg(
        e?.response?.data?.detail || "Failed to activate invite."
      );
      setStatus("error");
    }
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await GoogleSignin.hasPlayServices();
      const signInResult = await GoogleSignin.signIn();
      const idToken = signInResult?.data?.idToken;
      if (!idToken) throw new Error("No ID token from Google");
      await loginWithGoogle(idToken);
      // useEffect will trigger handleActivate after authToken changes
    } catch (e: any) {
      Alert.alert("Sign In Error", e?.message || "Sign in failed.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoToGroup = () => {
    if (groupId) {
      navigation.reset({
        index: 0,
        routes: [{ name: "App" }],
      });
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: "App" }],
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {status === "loading" || status === "activating" ? (
          <>
            <ActivityIndicator size="large" color="#5B67CA" />
            <Text style={styles.message}>
              {status === "loading"
                ? "Checking invite…"
                : "Activating your invite…"}
            </Text>
          </>
        ) : status === "needsLogin" ? (
          <>
            <Text style={styles.icon}>✉️</Text>
            <Text style={styles.title}>You're Invited!</Text>
            <Text style={styles.message}>
              Sign in to accept this invitation and join the group.
            </Text>
            <TouchableOpacity
              style={[styles.button, signingIn && styles.disabledButton]}
              onPress={handleGoogleSignIn}
              disabled={signingIn}
              activeOpacity={0.8}
            >
              {signingIn ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>Continue with Google</Text>
              )}
            </TouchableOpacity>
          </>
        ) : status === "success" ? (
          <>
            <Text style={styles.icon}>🎉</Text>
            <Text style={styles.title}>You're In!</Text>
            <Text style={styles.message}>
              Invite accepted successfully. You can now view the group.
            </Text>
            <TouchableOpacity
              style={styles.button}
              onPress={handleGoToGroup}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>Go to Group</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.icon}>❌</Text>
            <Text style={styles.title}>Oops!</Text>
            <Text style={styles.errorMessage}>{errorMsg}</Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={handleActivate}
              activeOpacity={0.8}
            >
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() =>
                navigation.reset({ index: 0, routes: [{ name: "App" }] })
              }
            >
              <Text style={styles.secondaryText}>Go Home</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FD",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1A1A2E",
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    color: "#7C7C8D",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
    marginTop: 8,
  },
  errorMessage: {
    fontSize: 15,
    color: "#E74C3C",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    backgroundColor: "#5B67CA",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: "100%",
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  retryBtn: {
    backgroundColor: "#5B67CA",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: "100%",
    alignItems: "center",
    marginBottom: 12,
  },
  retryText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  secondaryBtn: {
    paddingVertical: 10,
  },
  secondaryText: {
    fontSize: 15,
    color: "#5B67CA",
    fontWeight: "600",
  },
});
