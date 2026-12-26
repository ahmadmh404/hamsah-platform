import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { libraryScenarioLabels } from "../data/mockData";
import { createMockLibrary } from "../data/mockLibraryLoaders";
import { ScenarioSwitcher } from "../dev/ScenarioSwitcher";
import { ChildLibraryScreen } from "../screens/ChildLibraryScreen";
import { useDataVersion, useServices } from "../state/ServicesContext";
import { ServiceError } from "../types/account";
import type { ChildSummary } from "../types/domain";
import type { LibraryScenarioKey } from "../types/library";
import type { ChildLibraryRouteProps } from "./types";

const OPTIONS = (
  Object.keys(libraryScenarioLabels) as LibraryScenarioKey[]
).map((key) => ({
  key,
  label: libraryScenarioLabels[key],
}));

export interface ChildLibraryRouteComponentProps extends ChildLibraryRouteProps {}

export const ChildLibraryRoute: React.FC<ChildLibraryRouteComponentProps> = ({
  navigation,
  route,
}) => {
  const [scenario, setScenario] = useState<LibraryScenarioKey>("default");
  const mock = useMemo(() => createMockLibrary(scenario), [scenario]);
  const { children } = useServices();
  const dataVersion = useDataVersion();
  const [stored, setStored] = useState<ChildSummary>(route.params.child);
  // Keeps the header in step with edits made in the child editor, and leaves if the child was deleted.
  useEffect(() => {
    let active = true;
    children.get(route.params.child.childId).then(
      (found) => {
        if (active)
          setStored({
            childId: found.childId,
            firstName: found.firstName,
            ageBand: found.ageBand,
          });
      },
      (error: unknown) => {
        if (
          active &&
          error instanceof ServiceError &&
          error.code === "not_found"
        )
          navigation.popToTop();
      },
    );
    return () => {
      active = false;
    };
  }, [children, dataVersion, navigation, route.params.child.childId]);
  // The mock only decides the child in the long-name edge case.
  const child = scenario === "long_name_exact_page" ? mock.child : stored;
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
        onEditChild={(editChild) =>
          navigation.navigate("ChildEditor", { childId: editChild.childId })
        }
        onOpenSituation={(conversationId) =>
          navigation.navigate("Situation", { conversationId })
        }
        onStartIntake={(startChild) =>
          navigation.navigate("GuidedIntake", { child: startChild })
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({ root: { flex: 1 } });

export default ChildLibraryRoute;
