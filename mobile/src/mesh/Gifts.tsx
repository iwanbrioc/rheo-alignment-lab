import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button, Card, Field, palette, styles } from "./ui";
import { Brand } from "./Brand";
import { readGifts } from "./welcome.mjs";

const key = "@rheo/private-gifts/v1";
const questions = [
  [
    "What I know",
    "What do you know that you could teach a neighbour?",
    "I know which local walks are step-free.",
  ],
  [
    "What I can do",
    "What do you enjoy doing or making?",
    "I can patch a puncture or bake bread.",
  ],
  [
    "What I care about",
    "What do you care deeply about?",
    "I want new neighbours to feel welcome.",
  ],
] as const;

export function Gifts({
  editing,
  close,
}: {
  editing: boolean;
  close: () => void;
}) {
  const [step, setStep] = useState(-1);
  const [notes, setNotes] = useState(["", "", ""]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [unread, setUnread] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(key)
      .then(readGifts)
      .then((saved) => {
        if (!live) return;
        if (saved && !editing) return close();
        if (saved) {
          setNotes(saved);
          setStep(3);
        }
        setUnread(false);
        setBusy(false);
      })
      .catch(() => {
        if (live) {
          setUnread(true);
          setBusy(false);
        }
      });
    return () => {
      live = false;
    };
  }, [attempt, editing, close]);
  async function finish(values: string[]) {
    setBusy(true);
    try {
      await AsyncStorage.setItem(
        key,
        JSON.stringify(values.map((x) => x.trim())),
      );
      close();
    } catch {
      setBusy(false);
      setError(
        "Couldn’t save on this phone. Try again or leave without saving.",
      );
    }
  }
  if (busy) return <ActivityIndicator accessibilityLabel="What I could offer" />;
  const question = questions[step];
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        key={step}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ marginBottom: 24 }}><Brand /></View>
        {unread ? (
          <>
            <Text style={styles.body}>
              Your notes couldn’t be read. Your saved notes are unchanged.
            </Text>
            <Button
              label="Try again"
              onPress={() => {
                setBusy(true);
                retry((n) => n + 1);
              }}
            />
            <Button secondary label="Go back" onPress={close} />
          </>
        ) : (
          <>
            {step < 0 ? (
              <>
                <Text accessibilityRole="header" style={styles.title}>
                  What I could offer
                </Text>
                <Text style={styles.body}>
                  Find local help, offer what you can and get to know your
                  neighbours. You can ask for help without offering anything.
                </Text>
                <Card>
                  <Text style={styles.h3}>
                    What do you bring to your neighbourhood?
                  </Text>
                  <Text style={styles.body}>
                    Three optional questions about what you know, what you can do and what you care about.
                  </Text>
                </Card>
                <Button label="Think about what I could offer" onPress={() => setStep(0)} />
              </>
            ) : question ? (
              <>
                <View style={styles.row}>
                  {questions.map(([name], i) => (
                    <View
                      key={name}
                      style={{
                        flex: 1,
                        height: 5,
                        borderRadius: 4,
                        backgroundColor:
                          i <= step ? palette.green : palette.line,
                      }}
                    />
                  ))}
                </View>
                <Text style={styles.small}>Question {step + 1} of 3</Text>
                <Text accessibilityRole="header" style={styles.title}>
                  {question[0]}
                </Text>
                <Field
                  multiline
                  style={{ minHeight: 110 }}
                  label={question[1]}
                  placeholder={question[2]}
                  maxLength={240}
                  value={notes[step]}
                  onChangeText={(v) =>
                    setNotes(notes.map((x, i) => (i === step ? v : x)))
                  }
                />
                <Button
                  label={
                    notes[step]?.trim()
                      ? step === 2
                        ? "Review my notes"
                        : "Next"
                      : "Skip this question"
                  }
                  onPress={() => setStep(step + 1)}
                />
                <Button
                  secondary
                  label="Back"
                  onPress={() => setStep(step - 1)}
                />
              </>
            ) : (
              <>
                <Text accessibilityRole="header" style={styles.title}>
                  What I could offer
                </Text>
                <Card>
                  {questions.map(([name], i) => (
                    <View key={name}>
                      <Text style={styles.label}>{name}</Text>
                      <Text style={styles.body}>
                        {notes[i]?.trim() || "Left open"}
                      </Text>
                    </View>
                  ))}
                </Card>
                <Text style={styles.body}>
                  To make an offer later, choose “Offer help or lend something” and
                  decide what to share.
                </Text>
                <Button
                  label="Save privately and finish"
                  onPress={() => void finish(notes)}
                />
                <Button
                  secondary
                  label="Edit answers"
                  onPress={() => setStep(0)}
                />
                {notes.some(Boolean) && (
                  <Button
                    secondary
                    label="Clear answers for review"
                    onPress={() => setNotes(["", "", ""])}
                  />
                )}
              </>
            )}
            <Text style={styles.small}>
              Saved answers stay on this phone, unencrypted. They’re excluded
              from map sharing and backups. Edit them from “What I could offer” on the home screen.
            </Text>
            {!!error && (
              <Text accessibilityRole="alert" style={styles.body}>
                {error}
              </Text>
            )}
            <Button
              secondary
              label={
                editing || error
                  ? "Leave without saving"
                  : step < 0
                    ? "Skip for now"
                    : "Skip all and discard answers"
              }
              onPress={
                editing || error ? close : () => void finish(["", "", ""])
              }
            />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
