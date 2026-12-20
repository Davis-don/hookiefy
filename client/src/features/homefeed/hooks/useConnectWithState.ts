// src/features/homefeed/hooks/useConnectWithState.ts

import { useCallback, useState } from "react";

import { useConnect } from "./useConnect";

export type ConnectUiState = "idle" | "connecting" | "pending" | "connected";

export function useConnectWithState(requesterBusinessId: string) {
  const mutation = useConnect();

  const [stateByReceiver, setStateByReceiver] = useState<
    Record<string, ConnectUiState>
  >({});

  /**
   * Set of receiver business IDs that just transitioned to "pending"
   * in the most recent call. Cleared on the next connect() invocation.
   * DashboardHome reads this to fire a one-shot success confetti burst.
   */
  const [lastSucceeded, setLastSucceeded] = useState<string | null>(null);

  const setReceiverState = useCallback(
    (receiverId: string, next: ConnectUiState) => {
      setStateByReceiver((prev) => ({ ...prev, [receiverId]: next }));
    },
    [],
  );

  const connect = useCallback(
    async (receiverBusinessId: string, message?: string) => {
      if (!requesterBusinessId) {
        throw new Error("No active business selected.");
      }

      const current = stateByReceiver[receiverBusinessId] ?? "idle";
      if (current !== "idle") return;   // guard against double-click

      // ── 1. In-flight: connecting ─────────────────────────
      setReceiverState(receiverBusinessId, "connecting");

      try {
        await mutation.mutateAsync({
          requesterBusinessId,
          receiverBusinessId,
          message,
        });

        // ── 2. Success: pending ────────────────────────────
        setReceiverState(receiverBusinessId, "pending");
        setLastSucceeded(receiverBusinessId);
      } catch (err) {
        // ── 3. Failure: reset to idle ──────────────────────
        setReceiverState(receiverBusinessId, "idle");
        throw err;
      }
    },
    [
      requesterBusinessId,
      mutation,
      stateByReceiver,
      setReceiverState,
    ],
  );

  const getState = useCallback(
    (receiverBusinessId: string): ConnectUiState =>
      stateByReceiver[receiverBusinessId] ?? "idle",
    [stateByReceiver],
  );

  /**
   * Optional helper — lets a caller mark a connection as accepted
   * later (e.g. after the receiver accepts on their side and you
   * refetch). Clears lastSucceeded as a side effect.
   */
  const markConnected = useCallback(
    (receiverBusinessId: string) => {
      setReceiverState(receiverBusinessId, "connected");
      setLastSucceeded(null);
    },
    [setReceiverState],
  );

  const resetLastSucceeded = useCallback(() => {
    setLastSucceeded(null);
  }, []);

  return {
    connect,
    getState,
    lastSucceeded,
    resetLastSucceeded,
    markConnected,
    isMutating: mutation.isPending,
    error: mutation.error as Error | null,
    reset: mutation.reset,
  };
}