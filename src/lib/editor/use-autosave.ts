"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SiteConfig } from "@/lib/site-config-schema";
import type { EditorAction } from "./editor-store";

const RECOVERY_STORAGE_KEY = "fs_studio_unsaved_recovery_v2";
const AUTOSAVE_DEBOUNCE_MS = 1200;

interface StoredRecovery {
  savedAt: string;
  baseVersion: number;
  config: SiteConfig;
}

export function useAutosave({
  document,
  serverVersion,
  isDirty,
  dispatch,
}: {
  document: SiteConfig;
  serverVersion: number;
  isDirty: boolean;
  dispatch: React.Dispatch<EditorAction>;
}) {
  const [recoveryCandidate, setRecoveryCandidate] = useState<StoredRecovery | null>(null);
  const seqRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const retryRef = useRef<number | null>(null);
  const latestDocRef = useRef(document);
  const latestVersionRef = useRef(serverVersion);

  useEffect(() => {
    latestDocRef.current = document;
    latestVersionRef.current = serverVersion;
  }, [document, serverVersion]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(RECOVERY_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as StoredRecovery;
        if (parsed?.config && JSON.stringify(parsed.config) !== JSON.stringify(document)) {
          setRecoveryCandidate(parsed);
        } else {
          window.localStorage.removeItem(RECOVERY_STORAGE_KEY);
        }
      } catch {
        // Ignore corrupt local backup
      }
    }, 0);
    return () => window.clearTimeout(t);
    // Check once on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearRecoveryBackup = useCallback(() => {
    setRecoveryCandidate(null);
    try {
      window.localStorage.removeItem(RECOVERY_STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const performSave = useCallback(
    async (initialAttempt = 0) => {
      async function runAttempt(attempt: number) {
        const seq = ++seqRef.current;
        const snapshot = latestDocRef.current;
        const snapshotJson = JSON.stringify(snapshot);
        const expectedVersion = latestVersionRef.current;

        dispatch({ type: "SET_SAVE_STATUS", status: "saving" });

        try {
          const res = await fetch("/api/builder/autosave", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ config: snapshot, expectedVersion }),
          });

          if (seq !== seqRef.current) return;

          const data = (await res.json().catch(() => ({}))) as {
            draftVersion?: number;
            error?: string;
          };

          if (res.status === 409) {
            dispatch({
              type: "SET_SAVE_STATUS",
              status: "conflict",
              error: data.error || "Xung đột phiên bản trên máy chủ.",
            });
            return;
          }

          if (!res.ok || typeof data.draftVersion !== "number") {
            throw new Error(data.error || `Lỗi máy chủ (${res.status})`);
          }

          clearRecoveryBackup();
          dispatch({
            type: "MARK_SAVED",
            draftVersion: data.draftVersion,
            savedJson: snapshotJson,
          });
        } catch (err) {
          if (seq !== seqRef.current) return;

          try {
            window.localStorage.setItem(
              RECOVERY_STORAGE_KEY,
              JSON.stringify({
                savedAt: new Date().toISOString(),
                baseVersion: expectedVersion,
                config: snapshot,
              } satisfies StoredRecovery)
            );
          } catch {
            // Ignore quota errors
          }

          if (attempt < 2) {
            const delayMs = attempt === 0 ? 2500 : 6000;
            dispatch({
              type: "SET_SAVE_STATUS",
              status: "offline-queued",
              error: "Đang thử lưu lại bản nháp...",
            });
            retryRef.current = window.setTimeout(() => {
              void runAttempt(attempt + 1);
            }, delayMs);
            return;
          }

          dispatch({
            type: "SET_SAVE_STATUS",
            status: "error",
            error: err instanceof Error ? err.message : "Mất kết nối — đã lưu tạm cục bộ.",
          });
        }
      }

      await runAttempt(initialAttempt);
    },
    [clearRecoveryBackup, dispatch]
  );

  useEffect(() => {
    if (!isDirty) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (retryRef.current) window.clearTimeout(retryRef.current);

    timerRef.current = window.setTimeout(() => {
      void performSave(0);
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (retryRef.current) window.clearTimeout(retryRef.current);
    };
  }, [document, isDirty, performSave]);

  function applyRecoveredDraft() {
    if (!recoveryCandidate) return;
    dispatch({ type: "SET_DOCUMENT", document: recoveryCandidate.config, recordHistory: true });
    clearRecoveryBackup();
  }

  return {
    recoveryCandidate,
    applyRecoveredDraft,
    dismissRecoveryDraft: clearRecoveryBackup,
    triggerManualSave: () => performSave(0),
  };
}
