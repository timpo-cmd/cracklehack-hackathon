const paths: Record<string, string> = {
  home: "M3 10 12 3l9 7v11H3z M9 21v-7h6v7 M4 10h16",
  journal: "M4 4h13a2 2 0 0 1 2 2v15H6a2 2 0 0 1-2-2z M8 4v17 M11 9h5 M11 12h4",
  decor:
    "M4 10h16l-2 11H6z M3 7h18v3H3z M11 7Q8 1 5 3q1 4 6 4 M12 7q0-6 7-6-1 5-7 6",
  impact: "M12 21V9 M12 15Q4 16 3 8q8 0 9 7 M12 11q0-8 9-9 0 8-9 9",
  settings:
    "M4 7h7m5 0h4 M4 17h2m5 0h9 M15 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M11 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  leaf: "M4 20Q4 5 20 3q1 15-13 15 M4 20 15 9",
  sun: "M12 7a5 5 0 1 0 .01 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  check: "m4 12 5 5L20 6",
  water: "M12 2Q8 8 5 13a7 7 0 1 0 14 0q-3-6-7-11z",
  clock: "M12 3a9 9 0 1 0 .01 0 M12 6v6l4 2",
  seed: "M4 19C1 10 11 3 21 3c0 12-8 19-17 16z M5 18l9-9",
  play: "m8 4 12 8-12 8z",
  heart: "M12 20 4 12C-2 4 8 0 12 7 17 0 26 4 20 12z",
  close: "m5 5 14 14 M19 5 5 19",
  lab: "M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3 M7 15h10",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3",
  book: "M12 6Q6 2 2 4v15q6-2 10 2 4-4 10-2V4q-6-2-10 2v15",
  sprout: "M12 21v-8 M12 16Q3 16 2 7q10 0 10 9 M12 13q0-10 10-10-1 9-10 10",
  globe: "M12 3a9 9 0 1 0 .01 0 M3 12h18 M12 3q-5 9 0 18 M12 3q5 9 0 18",
  star: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  alert: "M12 3 2 20h20z M12 10v4 M12 17v.5",
  care: "M3 8h11v10H4z M14 11l6-5 2 2-8 9 M3 9Q-1 6 2 5h3",
};
export default function Icon({ id, size = 19 }: { id: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[id] || paths.leaf} />
    </svg>
  );
}
