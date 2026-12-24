import { View, Text, StyleSheet } from "react-native";

export default function PlayerScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.placeholderText}>Story player (placeholder)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
    paddingHorizontal: 24,
  },
});
