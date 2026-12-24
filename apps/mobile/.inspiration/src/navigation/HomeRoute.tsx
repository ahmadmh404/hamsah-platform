import React, { useMemo, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { createMockLoader } from "../data/mockLoaders";
import { scenarioLabels } from "../data/mockData";
import { ScenarioSwitcher } from "../dev/ScenarioSwitcher";
import { HomeScreen } from "../screens/HomeScreen";
import type { HomeScenarioKey } from "../types/home";
import type { HomeRouteProps } from "./types";

const OPTIONS = (Object.keys(scenarioLabels) as HomeScenarioKey[]).map(
  (key) => ({ key, label: scenarioLabels[key] }),
);
const notYet = (label: string) => (): void => Alert.alert(label);

export interface HomeRouteComponentProps extends HomeRouteProps {}

/** Adapts navigation to HomeScreen. Swap `createMockLoader` for the real API when it exists. */
export const HomeRoute: React.FC<HomeRouteComponentProps> = ({
  navigation,
}) => {
  const [scenario, setScenario] = useState<HomeScenarioKey>("default");
  const loader = useMemo(() => createMockLoader(scenario), [scenario]);
  return (
    <View style={styles.root}>
      {__DEV__ ? (
        <ScenarioSwitcher
          options={OPTIONS}
          selected={scenario}
          onSelect={(k) => setScenario(k as HomeScenarioKey)}
        />
      ) : null}
      <HomeScreen
        key={scenario}
        loader={loader}
        onOpenSituation={notYet("open situation")}
        onStartIntake={(child) =>
          navigation.navigate("GuidedIntake", { child })
        }
        onOpenCheckIn={notYet("open check-in")}
        onOpenLibrary={(child) =>
          navigation.navigate("ChildLibrary", { child })
        }
        onOpenSettings={notYet("settings")}
        onOpenHelp={notYet("help")}
        onAddChild={notYet("add child")}
      />
    </View>
  );
};

const styles = StyleSheet.create({ root: { flex: 1 } });

export default HomeRoute;
