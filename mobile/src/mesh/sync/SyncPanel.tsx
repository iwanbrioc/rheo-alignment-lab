import React from "react";
import { Alert, Text } from "react-native";
import { Button, Card, styles } from "../ui";
import type { useMeshSync } from "./useMeshSync";
export function SyncPanel({
  sync,
  onError,
}: {
  sync: ReturnType<typeof useMeshSync>;
  onError: (error: unknown) => void;
}) {
  return (
    <Card>
      <Text style={styles.h3}>Share with nearby phones</Text>
      <Text style={styles.body}>
        Compatible iPhones nearby can pass along map entries you mark as shareable. This is still being tested. It does not need internet or a separate app.
      </Text>
      <Text accessibilityLiveRegion="polite" style={styles.body}>
        {sync.message}
      </Text>
      <Text style={styles.small}>
        {sync.status.active ? "Nearby sharing on" : "Nearby sharing paused"} ·{" "}
        {sync.status.bluetoothLinks} Bluetooth connections · {sync.status.wifiPeers}{" "}
        local network connections · {sync.records.length} stored updates
      </Text>
      {!sync.available && (
        <Text style={styles.body}>
          Nearby sharing is not available in this build. You can still share a map file below.
        </Text>
      )}
      <Button
        disabled={!sync.available || !sync.ready}
        label={sync.enabled ? "Stop nearby sharing" : "Start nearby sharing"}
        onPress={() => {
          if (sync.enabled) {
            void sync.stop().catch(onError);
            return;
          }
          Alert.alert(
            "Start nearby sharing?",
            "Nearby phones can read and pass on entries you mark as shareable, including any saved locations and contact labels. Private resources, My day and your current location stay on this phone. Check received information before relying on it. Keep Rheo open while you share.",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Start sharing",
                onPress: () => {
                  void sync.start().catch(onError);
                },
              },
            ],
          );
        }}
      />
      <Button
        secondary
        label="Stop sharing and clear received copies"
        onPress={() =>
          Alert.alert(
            "Clear received copies from this phone?",
            "Your map stays on this phone. Copies already passed to other phones cannot be recalled.",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Clear received copies",
                style: "destructive",
                onPress: () => {
                  void sync.clear().catch(onError);
                },
              },
            ],
          )
        }
      />
      <Text style={styles.small}>
        Keep Rheo open on nearby phones. Public updates may be carried onward
        for up to seven days. Receiving a record does not verify it.
      </Text>
      {sync.records.some((r) => r.status === "held") && (
        <Button
          secondary
          label="Try adding pending updates again"
          onPress={() => {
            void sync.retryHeld().catch(onError);
          }}
        />
      )}
      {sync.records
        .filter((r) => r.status === "held")
        .map((record) => (
          <React.Fragment key={record.id}>
            <Text style={styles.h3}>Update waiting to be added</Text>
            <Text selectable style={styles.small}>
              Publisher {record.publisher} ·{" "}
              {new Date(record.createdAt).toLocaleString()}
            </Text>
            <Text style={styles.body}>{record.reason}</Text>
            <Text selectable style={styles.small}>
              {record.payload}
            </Text>
          </React.Fragment>
        ))}
    </Card>
  );
}
