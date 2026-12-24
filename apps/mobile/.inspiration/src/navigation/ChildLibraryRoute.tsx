import React, { useMemo, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { libraryScenarioLabels } from "../data/mockData";
import { createMockLibrary } from "../data/mockLibraryLoaders";
import { ScenarioSwitcher } from "../dev/ScenarioSwitcher";
import { ChildLibraryScreen } from "../screens/ChildLibraryScreen";
import type { LibraryScenarioKey } from "../types/library";
import type { ChildLibraryRouteProps } from "./types";

const OPTIONS = (
  Object.keys(libraryScenarioLabels) as LibraryScenarioKey[]
).map((key) => ({
  key,
  label: libraryScenarioLabels[key],
}));
const notYet = (label: string) => (): void => Alert.alert(label);

export interface ChildLibraryRouteComponentProps extends ChildLibraryRouteProps {}

export const ChildLibraryRoute: React.FC<ChildLibraryRouteComponentProps> = ({
  navigation,
  route,
}) => {
  const [scenario, setScenario] = useState<LibraryScenarioKey>("default");
  const mock = useMemo(() => createMockLibrary(scenario), [scenario]);
  // Real data: the child comes from navigation; the mock only decides the child in the long-name edge case.
  const child =
    scenario === "long_name_exact_page" ? mock.child : route.params.child;
  return (
    <View style={styles.root}>
      {__DEV__ ? (
        <ScenarioSwitcher
          options={OPTIONS}
          selected={scenario}
          onSelect={(k) => setScenario(k as LibraryScenarioKey)}
        />
      ) : null}
      <ChildLibraryScreen
        key={scenario}
        child={child}
        loader={mock.loader}
        onBack={() => navigation.goBack()}
        onEditChild={notYet("edit child")}
        onOpenSituation={notYet("open situation")}
        onStartIntake={(startChild) =>
          navigation.navigate("GuidedIntake", { child: startChild })
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({ root: { flex: 1 } });

export default ChildLibraryRoute;
