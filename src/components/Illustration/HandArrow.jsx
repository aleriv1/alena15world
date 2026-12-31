import styles from "./HandArrow.module.scss";

export function HandArrowUpRight() {
  return (
    <svg
      width="19"
      height="16"
      viewBox="0 0 28 23"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 17.5C9 21 19 17 24 3.5M14 6.5Q19 5.8 24.5 2.7Q23.8 8 25.5 12" />
      <path d="M8 19.5Q16 18.9 21 10" strokeWidth=".8" />
    </svg>
  );
}

export function HandArrowUp() {
  return (
    <svg
      width="16"
      height="19"
      viewBox="0 0 23 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17 25C10 22 8 13 11.5 3M3.5 11Q8 7 11.8 2Q14.3 7.5 19 11" />
      <path d="M10.8 7Q8 16 13.5 22" strokeWidth=".8" />
    </svg>
  );
}

export function DiaryBackArrow() {
  return (
    <svg
      className={styles.back}
      width="1.75em"
      height="1em"
      viewBox="0 0 36 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M33 8.5C26 12.5 18 7.3 4 11M13.5 3.2Q8.4 6.4 2.5 11.6Q7.8 13.2 12.5 17" />
      <path d="M4.6 11.8Q10.6 9.5 18 9.5" strokeWidth=".8" />
    </svg>
  );
}

export default function HandArrow({ forward = false }) {
  return (
    <svg
      className={forward ? styles.forward : styles.back}
      width="21"
      height="15"
      viewBox="0 0 30 21"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M27.5 6.5Q20 14.5 3 10M12 3Q8 7 2 10Q7.8 13 11 18" />
      <path d="M4 10Q15 13.8 22 10.5" strokeWidth=".8" />
    </svg>
  );
}
