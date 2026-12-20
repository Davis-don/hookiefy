// src/features/components/newbusiness/follow/FollowCount.tsx

import './followcount.css'

type Props = {
  count: number;
  label?: string;
  className?: string;
};

function formatCount(n: number): string {
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(n);
}

function FollowCount({ count, label, className }: Props) {
  const formatted = formatCount(count);
  const text =
    label ?? `${formatted} follower${count === 1 ? "" : "s"}`;

  return (
    <span
      className={"ig-follow-count" + (className ? ` ${className}` : "")}
      aria-label={text}
      title={text}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
      <span className="ig-follow-count__text">{formatted}</span>
    </span>
  );
}

export default FollowCount;