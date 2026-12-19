import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@clerk/expo';

export default function HomeScreen() {
  const { isSignedIn, userId } = useAuth();
  const router = useRouter();

  if (!isSignedIn) {
    return null;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>Welcome back</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your children</Text>
        <View style={styles.childrenList}>
          <TouchableOpacity style={styles.childChip} onPress={() => router.push('/(parent)/child/1')}>
            <Text style={styles.childChipText}>Layla (4)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.childChip} onPress={() => router.push('/(parent)/child/2')}>
            <Text style={styles.childChipText}>Omar (3)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addChildChip} onPress={() => router.push('/(parent)/child/new')}>
            <Text style={styles.addChildChipText}>+ Add child</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current situation</Text>
        <TouchableOpacity style={styles.situationCard} onPress={() => router.push('/(parent)/situation/1')}>
          <Text style={styles.situationTitle}>Bedtime refusal</Text>
          <Text style={styles.situationMeta}>Layla · Started 2 hours ago</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming check-in</Text>
        <View style={styles.checkinCard}>
          <Text style={styles.checkinTitle}>How did bedtime go?</Text>
          <Text style={styles.checkinMeta}>Due tomorrow at 8:00 PM</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  childrenList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  childChip: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  childChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  addChildChip: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderStyle: 'dashed',
  },
  addChildChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  situationCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  situationTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  situationMeta: {
    fontSize: 14,
    color: '#666',
  },
  checkinCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  checkinTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  checkinMeta: {
    fontSize: 14,
    color: '#666',
  },
});
