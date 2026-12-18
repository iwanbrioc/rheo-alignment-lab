import { useStepBack } from "./ActionLimit";
import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button, Card, styles } from "./ui";
import { planLabel } from "./welcome.mjs";

const key = "@rheo/private-plans/v1";
async function read(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(key);
  const values = raw === null ? [] : JSON.parse(raw);
  if (!Array.isArray(values) || values.some((v) => typeof v !== "string"))
    throw Error("Cannot read your plans.");
  return values;
}
export async function addPlan(title: string, when: string) {
  const plans = await read();
  const entry = planLabel(when) + " · " + title;
  await AsyncStorage.setItem(
    key,
    JSON.stringify([entry, ...plans.filter((p) => p !== entry)]),
  );
}
export function QuickPlans() {
  const [plans, setPlans] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useStepBack(!!selected, () => setSelected(null));
  useEffect(() => {
    read()
      .then(setPlans)
      .catch(() =>
        setError("Couldn’t read private plans. Reopen My day to retry."),
      );
  }, []);
  async function remove(entry: string) {
    setBusy(true);
    const next = plans.filter((p) => p !== entry);
    try {
      await AsyncStorage.setItem(key, JSON.stringify(next));
      setPlans(next);
      setSelected(null);
      setError("");
    } catch {
      setError("Couldn’t remove this plan. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <Text style={styles.h3}>Private plans</Text>
      <Text style={styles.small}>
        Only on this phone. No reminders or bookings. These plans are separate
        from map backups.
      </Text>
      {!!error && (
        <Text accessibilityRole="alert" style={styles.body}>
          {error}
        </Text>
      )}
      {!plans.length && <Text style={styles.body}>No private steps saved yet.</Text>}
      {!selected && plans.map((entry) => (
        <Button key={entry} secondary label={entry} onPress={() => setSelected(entry)} />
      ))}
      {selected && <View>
        <Text style={styles.body}>{selected}</Text>
        <Button secondary disabled={busy} label="Remove this step" onPress={() => void remove(selected)} />

      </View>}
    </Card>
  );
}
