// src/features/homefeed/hooks/useConnect.ts

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  connectToBusiness,
  type CreateConnectionPayload,
  type CreateConnectionResponse,
} from "../api/connect";

export type ConnectVariables = {
  requesterBusinessId: string;
  receiverBusinessId: string;
  message?: string;
};

export function useConnect() {
  const qc = useQueryClient();

  return useMutation<
    CreateConnectionResponse,
    Error,
    ConnectVariables
  >({
    mutationFn: ({ requesterBusinessId, receiverBusinessId, message }) => {
      const payload: CreateConnectionPayload = {
        receiver: receiverBusinessId,
        ...(message ? { message } : {}),
      };
      return connectToBusiness(requesterBusinessId, payload);
    },
    onSuccess: (_data, vars) => {
      // Refresh any feed/connection queries that could be affected
      qc.invalidateQueries({ queryKey: ["homefeed"] });
      qc.invalidateQueries({ queryKey: ["connections"] });
      qc.invalidateQueries({
        queryKey: ["connections", vars.receiverBusinessId],
      });
    },
  });
}