import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { Text } from "@/components/ui";
import { HomeScreenView } from "@/features/home/components/organisms/HomeScreenView";
import { ChildEditorScreen } from "@/features/children/screens/ChildEditorScreen";
import { SettingsScreen } from "@/features/settings/screens/SettingsScreen";
import { ParentGateDialog } from "@/features/parent-gate";
import type { HomeLoadState } from "@/features/home/types";
import { IntakeScreen } from "@/features/intake/screens/IntakeScreen";
import { SafetyScreen } from "@/features/safety/screens/SafetyScreen";
import type { IntakeGateway } from "@/features/intake/types";

const previewSafetyLoader = async () => ({
  conversationId: "123e4567-e89b-42d3-a456-4266141740aa",
  childId: childA.childId,
  state: "redirected" as const,
  safetyOutcome: "redirected" as const,
  reasonCategory: "safety_concern" as const,
  messageTemplateId: "safety_concern_v1",
  resources: [],
  canEditAnswers: true,
  childFirstName: childA.firstName,
});

const childA = {
  childId: "123e4567-e89b-42d3-a456-426614174000",
  firstName: "ليلى",
  ageYears: 4 as const,
};
const childB = {
  childId: "123e4567-e89b-42d3-a456-426614174001",
  firstName: "آدم",
  ageYears: 3 as const,
};

const readyState: HomeLoadState = {
  type: "ready",
  children: [childA, childB],
  selectedChild: childA,
  home: {
    isFirstRun: false,
    selectedChildId: childA.childId,
    activeSituation: {
      conversationId: "123e4567-e89b-42d3-a456-426614174100",
      childFirstName: "ليلى",
      triggerContext: "sleep",
      behaviorType: "stall_bedtime",
      state: "guidance_ready",
      storyStatus: null,
      createdAt: "2026-12-20T10:00:00.000Z",
    },
    checkIn: {
      conversationId: "123e4567-e89b-42d3-a456-426614174101",
      childFirstName: "ليلى",
      triggerContext: "sleep",
      dueAt: "2026-12-20T10:00:00.000Z",
    },
    recent: [
      {
        conversationId: "123e4567-e89b-42d3-a456-426614174201",
        triggerContext: "transition",
        behaviorType: "refuse_to_stop",
        createdAt: "2026-12-10T10:00:00.000Z",
      },
      {
        conversationId: "123e4567-e89b-42d3-a456-426614174202",
        triggerContext: "food",
        behaviorType: "refuse_food",
        createdAt: "2026-12-06T10:00:00.000Z",
      },
      {
        conversationId: "123e4567-e89b-42d3-a456-426614174203",
        triggerContext: "play",
        behaviorType: "refuse_share",
        createdAt: "2026-12-01T10:00:00.000Z",
      },
    ],
  },
  visibleHome: {
    hasDraft: false,
    activeSituation: {
      conversationId: "123e4567-e89b-42d3-a456-426614174100",
      childFirstName: "ليلى",
      triggerContext: "sleep",
      behaviorType: "stall_bedtime",
      state: "guidance_ready",
      storyStatus: null,
      createdAt: "2026-12-20T10:00:00.000Z",
    },
    checkIn: {
      conversationId: "123e4567-e89b-42d3-a456-426614174101",
      childFirstName: "ليلى",
      triggerContext: "sleep",
      dueAt: "2026-12-20T10:00:00.000Z",
    },
    recent: [
      {
        conversationId: "123e4567-e89b-42d3-a456-426614174201",
        triggerContext: "transition",
        behaviorType: "refuse_to_stop",
        createdAt: "2026-12-10T10:00:00.000Z",
      },
      {
        conversationId: "123e4567-e89b-42d3-a456-426614174202",
        triggerContext: "food",
        behaviorType: "refuse_food",
        createdAt: "2026-12-06T10:00:00.000Z",
      },
      {
        conversationId: "123e4567-e89b-42d3-a456-426614174203",
        triggerContext: "play",
        behaviorType: "refuse_share",
        createdAt: "2026-12-01T10:00:00.000Z",
      },
    ],
    isEmpty: false,
  },
};

type Overlay =
  "none" | "home" | "editor" | "settings" | "gate" | "intake" | "safety";

const previewGateway: IntakeGateway = {
  loadDraft: async () => null,
  saveDraft: async () => undefined,
  deleteDraft: async () => undefined,
  submit: async () => ({
    conversationId: "123e4567-e89b-42d3-a456-426614174100",
    state: "safety_screening",
    next: "safety_screen",
  }),
};

export default function OverlaysPreviewScreen() {
  const [overlay, setOverlay] = useState<Overlay>("none");
  const router = useRouter();
  const queryClient = useQueryClient();
  const noop = () => undefined;

  if (overlay === "home") {
    return (
      <HomeScreenView
        state={readyState}
        onSelectChild={noop}
        onSnoozeCheckIn={noop}
        onRetryChildren={noop}
        onRetryHome={() => setOverlay("none")}
        onAddChild={noop}
        onOpenSettings={() => setOverlay("settings")}
      />
    );
  }

  if (overlay === "editor") {
    queryClient.setQueryData(["preview-gate"], undefined);
    return (
      <ChildEditorScreen childId={null} onClose={() => setOverlay("none")} />
    );
  }

  if (overlay === "settings") {
    queryClient.setQueryData(["settings", "signed-out", "sheet", 0], {
      account: { email: "parent@example.com" },
      theme: "light",
      reminders: {
        checkInReminderEnabled: true,
        channel: "local",
        quietHours: { start: "21:00", end: "07:00" },
      },
    });
    queryClient.setQueryData(["children", "signed-out"], {
      items: [childA, childB],
    });
    return (
      <SettingsScreen
        onClose={() => setOverlay("none")}
        onEditChild={noop}
        onAddChild={noop}
      />
    );
  }

  if (overlay === "gate") {
    const sampleChallenge = {
      challengeId: "123e4567-e89b-42d3-a456-426614174000",
      prompt: "اضغط على الرقم ثلاثة وعشرين",
      choices: ["ثلاثة", "أربعة", "عشرة", "خمسة عشر", "عشرون", "واحد وعشرون"],
      attemptsRemaining: 3,
      cooldownSecondsRemaining: 0,
    };
    for (const attempt of [0, 1, 2]) {
      queryClient.setQueryData(["gate", "challenge", attempt], sampleChallenge);
    }
    return (
      <ParentGateDialog
        visible
        onPassed={() => setOverlay("none")}
        onCancel={() => setOverlay("none")}
      />
    );
  }

  if (overlay === "intake") {
    return (
      <IntakeScreen
        child={childA}
        gateway={previewGateway}
        onExit={() => setOverlay("none")}
        onSubmitted={() => setOverlay("safety")}
        onReturnHome={() => setOverlay("none")}
      />
    );
  }

  if (overlay === "safety") {
    return (
      <SafetyScreen
        conversationId="123e4567-e89b-42d3-a456-4266141740aa"
        loader={previewSafetyLoader}
        onEditAnswers={() => setOverlay("none")}
        onGoHome={() => setOverlay("none")}
        onOpenResource={() => undefined}
      />
    );
  }

  return (
    <View style={styles.menu}>
      <Text variant="title">Overlays preview</Text>
      {(
        ["home", "editor", "settings", "gate", "intake", "safety"] as const
      ).map((item) => (
        <Pressable
          key={item}
          onPress={() => setOverlay(item)}
          style={styles.button}
          testID={`preview-${item}`}
        >
          <Text variant="button">{item}</Text>
        </Pressable>
      ))}
      <Pressable onPress={() => router.back()} style={styles.button}>
        <Text variant="button">back</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  menu: { flex: 1, padding: 24, gap: 12 },
  button: {
    padding: 16,
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 12,
    alignItems: "center",
  },
});
