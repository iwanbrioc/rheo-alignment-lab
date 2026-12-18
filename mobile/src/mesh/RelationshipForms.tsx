import React, { useState } from "react";
import { Text } from "react-native";
import type { MeshState, SessionInput } from "./types";
import { useStepBack } from "./ActionLimit";
import { Button, Choice, Field, styles } from "./ui";

export function ConnectionForm({ state, onSave, busy }: {
  state: MeshState;
  onSave: (from: string, to: string, relation: string) => Promise<void>;
  busy: boolean;
}) {
  const [step, setStep] = useState(0);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [relation, setRelation] = useState("");
  const [error, setError] = useState("");
  useStepBack(step ? String(step) : false, () => { if (!busy) setStep(step - 1); });
  return <>
    <Text accessibilityRole="header" style={styles.h2}>Connect two resources</Text>
    <Text style={styles.body}>A recorded link is not a recommendation or a travel route.</Text>
    {step === 0 && <>
      <Text style={styles.h3}>First resource</Text>
      {state.portals.map((p) => <Choice key={p.id} label={p.name} selected={from === p.id} onPress={() => { setFrom(p.id); setStep(1); }} />)}
    </>}
    {step === 1 && <>
      <Text style={styles.h3}>Second resource</Text>
      {state.portals.filter((p) => p.id !== from).map((p) => <Choice key={p.id} label={p.name} selected={to === p.id} onPress={() => { setTo(p.id); setStep(2); }} />)}
    </>}
    {step === 2 && <>
      <Field label="How are they connected?" value={relation} onChangeText={setRelation} maxLength={110} />
      <Button disabled={busy} label="Save connection" onPress={() => {
        void onSave(from, to, relation.trim()).catch((e) => setError(e instanceof Error ? e.message : String(e)));
      }} />
    </>}
    {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </>;
}

export function SessionForm({ state, onSave, busy }: {
  state: MeshState;
  onSave: (input: SessionInput) => Promise<void>;
  busy: boolean;
}) {
  const [step, setStep] = useState(0);
  const [portalId, setPortalId] = useState("");
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("10:00");
  const [end, setEnd] = useState("11:00");
  const [space, setSpace] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  useStepBack(step ? String(step) : false, () => { if (!busy) setStep(step - 1); });
  const fields = [
    { label: "Activity title", value: title, onChangeText: setTitle, maxLength: 100 },
    { label: "Start time (HH:00 or HH:30)", value: start, onChangeText: setStart, maxLength: 5 },
    { label: "End time (HH:00 or HH:30)", value: end, onChangeText: setEnd, maxLength: 5 },
    { label: "Where will it happen?", value: space, onChangeText: setSpace, maxLength: 70 },
    { label: "Invitation (optional)", value: description, onChangeText: setDescription, maxLength: 250, multiline: true },
  ];
  const field = fields[step - 1];
  return <>
    <Text accessibilityRole="header" style={styles.h2}>Propose an activity</Text>
    {step === 0 ? <>
      <Text style={styles.h3}>At which resource?</Text>
      {!state.portals.length && <Text style={styles.body}>Add a local place or resource first.</Text>}
      {state.portals.map((p) => <Choice key={p.id} label={p.name} selected={portalId === p.id} onPress={() => { setPortalId(p.id); setStep(1); }} />)}
    </> : field ? <>
      <Field key={field.label} {...field} />
      <Button disabled={busy} label={step === fields.length ? "Save activity" : "Continue"} onPress={() => {
        if (step < fields.length) { setStep(step + 1); return; }
        void onSave({ portalId, title: title.trim(), start, end, space: space.trim(), description: description.trim() }).catch((e) => setError(e instanceof Error ? e.message : String(e)));
      }} />
    </> : null}
    <Text style={styles.small}>Saving does not reserve a venue, notify anyone or confirm access.</Text>
    {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </>;
}
