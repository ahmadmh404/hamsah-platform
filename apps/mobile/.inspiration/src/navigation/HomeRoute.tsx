import React, { useMemo, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { createMockLoader } from "../data/mockLoaders";
import { scenarioLabels } from "../data/mockData";
import { ScenarioSwitcher } from "../dev/ScenarioSwitcher";
import { HomeScreen } from "../screens/HomeScreen";
import { useDataVersion, useServicesContext } from "../state/ServicesContext";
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
  const { loadHome } = useServicesContext();
  const dataVersion = useDataVersion();
  // The default scenario shows the stored children, so adding, editing or deleting one refreshes Home.
  // A fresh function per data version is what makes Home reload (loadHome itself keeps one identity).
  // The other scenarios are fixed design fixtures.
  const loader = useMemo(
    () =>
      scenario === "default" ? () => loadHome() : createMockLoader(scenario),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scenario, loadHome, scenario === "default" ? dataVersion : 0],
  );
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
        onOpenSituation={(conversationId) =>
          navigation.navigate("Situation", { conversationId })
        }
        onStartIntake={(child) =>
          navigation.navigate("GuidedIntake", { child })
        }
        onOpenCheckIn={(conversationId) =>
          navigation.navigate("CheckIn", { conversationId })
        }
        onOpenLibrary={(child) =>
          navigation.navigate("ChildLibrary", { child })
        }
        onOpenSettings={() => navigation.navigate("Settings")}
        onOpenHelp={notYet("help")}
        onAddChild={() => navigation.navigate("ChildEditor", { childId: null })}
      />
    </View>
  );
};

const styles = StyleSheet.create({ root: { flex: 1 } });

export default HomeRoute;
