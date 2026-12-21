"use client";

import { useSyncExternalStore } from "react";
import { OPENING_HOURS } from "@/data/site";
import { cairoClock, formatHour, openStatus } from "@/lib/hours";
import styles from "./OpeningHours.module.css";

const MINUTE = 60_000;

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, MINUTE / 2);
  return () => window.clearInterval(id);
};
/** Whole minutes, so the snapshot only changes when the displayed time would */
const getMinute = () => Math.floor(Date.now() / MINUTE);
/** The server can't know the visitor's "now"; the badge fills in after hydration */
const getServerMinute = () => null;

const useCairoClock = () => {
  const minute = useSyncExternalStore(subscribe, getMinute, getServerMinute);
  return minute === null ? null : cairoClock(minute * MINUTE);
};

export const OpenNowBadge = () => {
  const clock = useCairoClock();
  if (!clock) return <span className={styles.badge} data-pending aria-hidden="true" />;
  const status = openStatus(clock);
  return (
    <span className={styles.badge} data-open={status.open || undefined}>
      <span className={styles.dot} aria-hidden="true" />
      {status.open
        ? `Open now, until ${formatHour(status.closesAt)}`
        : `Closed now, opens ${status.opensToday ? "today" : "tomorrow"} at ${formatHour(status.opensAt)}`}
    </span>
  );
};

export const HoursTable = () => {
  const clock = useCairoClock();
  return (
    <table className={styles.table}>
      <caption className="sr-only">Opening hours, Cairo time</caption>
      <tbody>
        {OPENING_HOURS.map((row, index) => {
          const isToday = clock?.day === index;
          return (
            <tr key={row.day} data-today={isToday || undefined} aria-current={isToday ? "date" : undefined}>
              <th scope="row">{row.day}</th>
              <td className="tabular">
                {formatHour(row.open)} to {formatHour(row.close)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};
