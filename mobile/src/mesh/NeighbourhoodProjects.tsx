import React, { useState } from "react";
import { Text, View } from "react-native";
import { neighbourhoodProjects } from "./neighbourhoodProjects.mjs";
import { addPlan } from "./QuickPlans";
import { Button, Card, Choice, styles } from "./ui";

export function NeighbourhoodProjects({ onSaved }: { onSaved: () => void }) {
  const [selectedId, setSelectedId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const project = neighbourhoodProjects.find((p) => p.id === selectedId);

  async function save() {
    if (!project || saving) return;
    setSaving(true);
    try {
      await addPlan(project.next, "Later today");
      onSaved();
    } catch {
      setError("Couldn’t save this step. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <Text accessibilityRole="header" style={styles.h3}>
        Start a neighbourhood project
      </Text>
      <Text style={styles.body}>
        Pick one small step. These are ideas to try, not places or services that are open now.
      </Text>
      <View style={styles.row}>
        {neighbourhoodProjects.map((p) => (
          <Choice
            key={p.id}
            label={p.label}
            selected={p.id === selectedId}
            onPress={() => {
              if (!saving) {
                setSelectedId(p.id);
                setError("");
              }
            }}
          />
        ))}
      </View>
      {project && (
        <>
          <Text style={styles.h3}>{project.label}</Text>
          <Text style={styles.body}>{project.details}</Text>
          <Text style={styles.label}>First step</Text>
          <Text style={styles.body}>{project.next}</Text>
          <Button label="Save for later today" disabled={saving} onPress={() => void save()} />
          <Text style={styles.small}>Only on this phone. Nobody is notified.</Text>
          {!!error && <Text accessibilityRole="alert" style={styles.body}>{error}</Text>}
        </>
      )}
    </Card>
  );
}
