import React, { createContext, useCallback, useContext, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { actionPage } from "./actionPage.mjs";

type Scope = {
  visible: string[];
  register: (id: string, priority: number) => () => void;
  registerBack: (back: () => void) => () => void;
};
const ScopeContext = createContext<Scope | null>(null);

export function useActionSlot(priority = 0) {
  const id = useId();
  const scope = useContext(ScopeContext);
  const register = scope?.register;
  useLayoutEffect(() => register?.(id, priority), [id, priority, register]);
  return !scope || scope.visible.includes(id);
}

export function useStepBack(active: boolean | string, back: () => void) {
  const latest = useRef(back);
  latest.current = back;
  const registerBack = useContext(ScopeContext)?.registerBack;
  useLayoutEffect(() => active ? registerBack?.(() => latest.current()) : undefined, [active, registerBack]);
}

function NavigationButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ paddingHorizontal: 16, minHeight: 48, justifyContent: "center", backgroundColor: "#e0ecd7", borderRadius: 8, flex: 1 }}
    >
      <Text style={{ color: "#153a33", fontSize: 16, textAlign: "center" }}>{label}</Text>
    </Pressable>
  );
}

export function ActionLimit({ children, onBack, onPage }: {
  children: React.ReactNode;
  onBack?: () => void;
  onPage?: () => void;
}) {
  const [registry, setRegistry] = useState<[string, number][]>([]);
  const [requested, setRequested] = useState(0);
  const [stepBack, setStepBack] = useState<null | (() => void)>(null);
  const registerBack = useCallback((back: () => void) => {
    setStepBack(() => back);
    setRequested(0);
    return () => {
      setStepBack((current) => current === back ? null : current);
      setRequested(0);
    };
  }, []);
  const register = useCallback((id: string, priority: number) => {
    setRegistry((current) => current.some(([k]) => k === id) ? current : [...current, [id, priority]]);
    return () => setRegistry((current) => current.filter(([k]) => k !== id));
  }, []);
  const ids = useMemo(() => [...registry].sort((a, b) => b[1] - a[1]).map(([id]) => id), [registry]);
  const hasBack = Boolean(stepBack || onBack || ids.length > 3);
  const { visible, page, more } = actionPage(ids, requested, hasBack);
  const value = useMemo(() => ({ visible, register, registerBack }), [visible.join(","), register, registerBack]);
  useLayoutEffect(() => {
    if (page !== requested) setRequested(page);
  }, [page, requested]);
  const showBack = Boolean(stepBack || onBack || page > 0);
  function navigate(target: number) {
    setRequested(target);
    onPage?.();
  }
  return (
    <>
      <ScopeContext.Provider value={value}>{children}</ScopeContext.Provider>
      {(showBack || more) && (
        <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
          {showBack && (
            <NavigationButton label="Back" onPress={() => page > 0 ? navigate(page - 1) : (stepBack ?? onBack)?.()} />
          )}
          {more && <NavigationButton label="More choices" onPress={() => navigate(page + 1)} />}
        </View>
      )}
    </>
  );
}
