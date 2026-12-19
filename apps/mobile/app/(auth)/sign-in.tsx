import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { useSignIn, useAuth } from '@clerk/expo';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export default function SignInScreen() {
  const { signIn, setActive } = useSignIn() as any;
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [loading, setLoading] = useState(false);

  const handleEmailSubmit = async () => {
    if (!email) return;
    setLoading(true);
    try {
      await signIn.create({ identifier: email });
      setStep('code');
    } catch (error: any) {
      Alert.alert('Error', error.errors?.[0]?.longMessage ?? 'Failed to send code');
    } finally {
      setLoading(false);
    }
  };

  const handleCodeSubmit = async () => {
    if (!code) return;
    setLoading(true);
    try {
      await signIn.attemptFirstFactor({ code });
      await setActive({ session: signIn.createdSessionId });
      router.replace('/(parent)/home');
    } catch (error: any) {
      Alert.alert('Error', error.errors?.[0]?.longMessage ?? 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded) {
    return <View style={styles.container}><Text>Loading...</Text></View>;
  }

  if (isSignedIn) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Hamsah</Text>
      {step === 'email' ? (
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
          <Button title="Send code" onPress={handleEmailSubmit} disabled={loading} />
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
          <Button title="Verify" onPress={handleCodeSubmit} disabled={loading} />
          <Button title="Back" onPress={() => setStep('email')} color="#666" />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 32,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },
});