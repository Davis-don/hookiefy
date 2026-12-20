// src/features/components/newbusiness/follow/FollowButton.tsx

import { useEffect, useRef } from "react";

import { fireConfetti } from "../../utils/confetti";
import {
  useFollowBusiness,
  useUnfollowBusiness,
} from "../../../../features/engagements/hooks/useFollows";
import "./followButton.css";

type Props = {
  receiverBusinessId: string;
  connected?: boolean;
  label?: string;
  className?: string;
  onFollowed?: () => void;
  onUnfollowed?: () => void;
  onError?: (error: Error) => void;
};

function FollowButton({
  receiverBusinessId,
  connected = false,
  label,
  className,
  onFollowed,
  onUnfollowed,
  onError,
}: Props) {
  const btnRef = useRef<HTMLButtonElement | null>(null);

  const followMutation = useFollowBusiness();
  const unfollowMutation = useUnfollowBusiness();

  // ── Success burst ─────────────────────────────────────────
  const wasConnected = useRef(connected);

  useEffect(() => {
    if (connected && !wasConnected.current) {
      fireConfetti(btnRef.current, {
        count: 28,
        spread: 240,
        duration: 1100,
      });
    }
    wasConnected.current = connected;
  }, [connected]);

  // ── Click handler ─────────────────────────────────────────
  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    if (connected) {
      try {
        await unfollowMutation.mutateAsync(receiverBusinessId);
        onUnfollowed?.();
      } catch (err) {
        onError?.(err as Error);
      }
      return;
    }

    fireConfetti(btnRef.current, { count: 14, spread: 120, duration: 700 });

    try {
      await followMutation.mutateAsync(receiverBusinessId);
      onFollowed?.();
    } catch (err) {
      onError?.(err as Error);
    }
  };

  const text = label ?? (connected ? "Following" : "Follow");

  return (
    <button
      ref={btnRef}
      type="button"
      className={
        "ig-follow" +
        (connected ? " is-connected" : "") +
        (className ? ` ${className}` : "")
      }
      onClick={handleClick}
      aria-label={text}
      aria-pressed={connected}
    >
      <span className="ig-follow__label">{text}</span>
    </button>
  );
}

export default FollowButton;