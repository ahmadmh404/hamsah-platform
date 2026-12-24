import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import { useSignIn, useAuth } from "@clerk/expo";
import { useRouter } from "expo-router";
import { useState } from "react";

export default function SignInScreen() {
  const { signIn } = useSignIn();
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [loading, setLoading] = useState(false);

  const handleEmailSubmit = async () => {
    if (!email) return;
    setLoading(true);
    try {
      await signIn.create({ identifier: email });
      const { error } = await signIn.emailCode.sendCode();
      if (error) {
        Alert.alert("Error", error.message);
        return;
      }
      setStep("code");
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to send code",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCodeSubmit = async () => {
    if (!code) return;
    setLoading(true);
    try {
      const { error } = await signIn.emailCode.verifyCode({ code });
      if (error) {
        Alert.alert("Error", error.message);
        return;
      }
      if (signIn.status !== "complete") {
        Alert.alert("Error", "Sign-in could not be completed");
        return;
      }
      await signIn.finalize();
      router.replace("/(parent)/home");
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Invalid code",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (isSignedIn) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Hamsah</Text>
      {step === "email" ? (
        <>
          <TextInput
            style={styles.input}
            placeholder="Email address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <Button
            title="Send code"
            onPress={handleEmailSubmit}
            disabled={loading}
          />
        </>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="Enter code"
            value={code}
            onChangeText={setCode}
            keyboardType="numeric"
            autoComplete="one-time-code"
          />
          <Button
            title="Verify"
            onPress={handleCodeSubmit}
            disabled={loading}
          />
          <Button title="Back" onPress={() => setStep("email")} color="#666" />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    marginBottom: 32,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },
});
