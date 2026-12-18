import { useStepBack } from "./ActionLimit";
import React, { useState } from "react";
import { Text, View } from "react-native";
import { neighbourhoodProjects } from "./neighbourhoodProjects.mjs";
import { addPlan } from "./QuickPlans";
import { Button, Card, Choice, Field, styles } from "./ui";

export function NeighbourhoodProjects({ onSaved }: { onSaved: () => void }) {
  const [selectedId, setSelectedId] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const savingRef = React.useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const project = neighbourhoodProjects.find((p) => p.id === selectedId);
  useStepBack(!!project, () => {
    if (savingRef.current) return;
    if (editing) setEditing(false);
    else { setSelectedId(""); setDraft(""); }
  });

  async function save() {
    if (!project || savingRef.current || (editing && !draft.trim())) return;
    savingRef.current = true;
    setSaving(true);
    try {
      await addPlan(editing ? draft.trim() : project.next, "Later today");
      onSaved();
    } catch {
      setError("Couldn’t save this step. Try again.");
    } finally {
      savingRef.current = false;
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
      {!project && <View style={styles.row}>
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
      </View>}
      {project && (
        <>
          <Text style={styles.h3}>{project.label}</Text>
          <Text style={styles.body}>{project.details}</Text>
          {editing ? (
            <Field label="My first step" value={draft} onChangeText={setDraft} multiline maxLength={240} />
          ) : (
            <>
              <Text style={styles.label}>First step</Text>
              <Text style={styles.body}>{project.next}</Text>
            </>
          )}
          <Button label="Save for later today" disabled={saving || (editing && !draft.trim())} onPress={() => void save()} />
          {!editing && <Button secondary label="Edit first step" disabled={saving} onPress={() => {
            setDraft(project.next);
            setEditing(true);
          }} />}

          <Text style={styles.small}>Only on this phone. Nobody is notified.</Text>
          {!!error && <Text accessibilityRole="alert" style={styles.body}>{error}</Text>}
        </>
      )}
    </Card>
  );
}
