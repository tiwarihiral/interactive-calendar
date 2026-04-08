"use client";

import { useEffect, useMemo, useState, type CSSProperties, type ChangeEvent } from "react";
import clsx from "clsx";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths
} from "date-fns";
import styles from "./WallCalendar.module.css";

type DateRange = {
  start: Date | null;
  end: Date | null;
};

type StoredState = {
  monthNote: string;
  rangeNotes: Record<string, string>;
  monthEvents: Record<string, { title: string; remind: boolean }>;
  startISO: string | null;
  endISO: string | null;
};

type ThemeMode = "auto" | "ocean" | "sunset" | "forest" | "plum";

const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthHeroImages = [
  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1456613820599-bfe244172af5?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1400&q=80"
];
const monthThemeCycle: Array<Exclude<ThemeMode, "auto">> = [
  "plum",
  "ocean",
  "ocean",
  "forest",
  "forest",
  "sunset",
  "sunset",
  "ocean",
  "sunset",
  "forest",
  "plum",
  "plum"
];
const themePresets: Record<Exclude<ThemeMode, "auto">, { accent: string; accentSoft: string; sunday: string }> = {
  ocean: { accent: "#1798e0", accentSoft: "#dbf2ff", sunday: "#eef6ff" },
  sunset: { accent: "#e8743b", accentSoft: "#ffe9df", sunday: "#fff3eb" },
  forest: { accent: "#2f9e62", accentSoft: "#e2f6ea", sunday: "#edf9f1" },
  plum: { accent: "#8f67d8", accentSoft: "#efe8ff", sunday: "#f6f1ff" }
};
const holidayMap: Record<string, string> = {
  "01-26": "Republic Day",
  "08-15": "Independence Day",
  "10-02": "Gandhi Jayanti"
};

function toISO(date: Date | null): string | null {
  if (!date) {
    return null;
  }
  return format(date, "yyyy-MM-dd");
}

function makeRangeKey(start: Date, end: Date): string {
  return `${format(start, "yyyy-MM-dd")}__${format(end, "yyyy-MM-dd")}`;
}

function makeDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export default function WallCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [monthNote, setMonthNote] = useState("");
  const [rangeNotes, setRangeNotes] = useState<Record<string, string>>({});
  const [monthEvents, setMonthEvents] = useState<Record<string, { title: string; remind: boolean }>>({});
  const [eventDate, setEventDate] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [eventRemind, setEventRemind] = useState(true);
  const [reminderText, setReminderText] = useState("");
  const [customMonthImages, setCustomMonthImages] = useState<Record<number, string>>({});
  const [themeMode, setThemeMode] = useState<ThemeMode>("auto");
  const [monthTransition, setMonthTransition] = useState<"idle" | "left" | "right">("idle");

  const monthKey = useMemo(
    () => `calendar-${format(currentMonth, "yyyy-MM")}`,
    [currentMonth]
  );

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);
  const currentMonthIndex = currentMonth.getMonth();
  const monthStartDate = useMemo(() => startOfMonth(currentMonth), [currentMonth]);
  const monthEndDate = useMemo(() => endOfMonth(currentMonth), [currentMonth]);

  const monthHeroImage = useMemo(() => {
    return customMonthImages[currentMonthIndex] ?? monthHeroImages[currentMonthIndex];
  }, [currentMonthIndex, customMonthImages]);
  const resolvedTheme = useMemo<Exclude<ThemeMode, "auto">>(() => {
    if (themeMode !== "auto") {
      return themeMode;
    }
    return monthThemeCycle[currentMonth.getMonth()];
  }, [currentMonth, themeMode]);
  const cardStyle = useMemo(() => {
    const palette = themePresets[resolvedTheme];
    return {
      "--accent-color": palette.accent,
      "--accent-soft": palette.accentSoft,
      "--sunday-bg": palette.sunday
    } as CSSProperties;
  }, [resolvedTheme]);

  useEffect(() => {
    if (monthTransition === "idle") {
      return;
    }
    const timer = window.setTimeout(() => {
      setMonthTransition("idle");
    }, 320);
    return () => window.clearTimeout(timer);
  }, [monthTransition]);

  useEffect(() => {
    const rawCustomImages = localStorage.getItem("calendar-custom-month-images");
    if (!rawCustomImages) {
      return;
    }
    try {
      const parsed = JSON.parse(rawCustomImages) as Record<string, string>;
      const normalized: Record<number, string> = {};
      Object.entries(parsed).forEach(([key, value]) => {
        const monthNumber = Number(key);
        if (!Number.isNaN(monthNumber) && monthNumber >= 0 && monthNumber <= 11 && typeof value === "string") {
          normalized[monthNumber] = value;
        }
      });
      setCustomMonthImages(normalized);
    } catch {
      setCustomMonthImages({});
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("calendar-custom-month-images", JSON.stringify(customMonthImages));
  }, [customMonthImages]);

  useEffect(() => {
    const raw = localStorage.getItem(monthKey);
    if (!raw) {
      setRange({ start: null, end: null });
      setMonthNote("");
      setRangeNotes({});
      setMonthEvents({});
      return;
    }

    try {
      const stored = JSON.parse(raw) as StoredState & { rangeNote?: string };
      setMonthNote(stored.monthNote ?? "");
      const start = stored.startISO ? new Date(stored.startISO) : null;
      const end = stored.endISO ? new Date(stored.endISO) : null;
      const nextRangeNotes = stored.rangeNotes ?? {};
      const nextMonthEvents = stored.monthEvents ?? {};

      // Backward compatibility for previous month-level single rangeNote storage.
      if (stored.rangeNote && start && end) {
        nextRangeNotes[makeRangeKey(start, end)] = stored.rangeNote;
      }

      setRangeNotes(nextRangeNotes);
      setMonthEvents(nextMonthEvents);
      setRange({ start, end });
    } catch {
      setRange({ start: null, end: null });
      setMonthNote("");
      setRangeNotes({});
      setMonthEvents({});
    }
  }, [monthKey]);

  useEffect(() => {
    const state: StoredState = {
      monthNote,
      rangeNotes,
      monthEvents,
      startISO: toISO(range.start),
      endISO: toISO(range.end)
    };
    localStorage.setItem(monthKey, JSON.stringify(state));
  }, [monthEvents, monthKey, monthNote, rangeNotes, range.end, range.start]);

  useEffect(() => {
    const today = new Date();
    if (isSameMonth(today, currentMonth)) {
      setEventDate(format(today, "yyyy-MM-dd"));
    } else {
      setEventDate(format(monthStartDate, "yyyy-MM-dd"));
    }
  }, [currentMonth, monthStartDate]);

  function handleSelect(day: Date) {
    if (!range.start || (range.start && range.end)) {
      setRange({ start: day, end: null });
      return;
    }

    if (isBefore(day, range.start)) {
      setRange({ start: day, end: range.start });
      return;
    }

    setRange({ start: range.start, end: day });
  }

  const normalizedRange = useMemo(() => {
    if (range.start && range.end && isAfter(range.start, range.end)) {
      return { start: range.end, end: range.start };
    }
    return range;
  }, [range]);

  const rangeSummary = useMemo(() => {
    if (!normalizedRange.start) {
      return "No date range selected";
    }
    if (!normalizedRange.end) {
      return `Start date: ${format(normalizedRange.start, "MMM d, yyyy")}`;
    }
    return `${format(normalizedRange.start, "MMM d, yyyy")} - ${format(
      normalizedRange.end,
      "MMM d, yyyy"
    )}`;
  }, [normalizedRange.end, normalizedRange.start]);

  const activeRangeKey = useMemo(() => {
    if (!normalizedRange.start) {
      return null;
    }
    if (!normalizedRange.end) {
      return makeDateKey(normalizedRange.start);
    }
    return makeRangeKey(normalizedRange.start, normalizedRange.end);
  }, [normalizedRange.end, normalizedRange.start]);

  const activeRangeNote = useMemo(() => {
    if (!activeRangeKey) {
      return "";
    }
    return rangeNotes[activeRangeKey] ?? "";
  }, [activeRangeKey, rangeNotes]);

  function handleRangeNoteChange(value: string) {
    if (!activeRangeKey) {
      return;
    }
    setRangeNotes((prev) => ({
      ...prev,
      [activeRangeKey]: value
    }));
  }
  function navigateMonth(direction: "prev" | "next") {
    setMonthTransition(direction === "next" ? "right" : "left");
    setCurrentMonth((prev) => (direction === "next" ? addMonths(prev, 1) : subMonths(prev, 1)));
  }
  function saveEvent() {
    if (!eventDate || !eventTitle.trim()) {
      return;
    }
    setMonthEvents((prev) => ({
      ...prev,
      [eventDate]: {
        title: eventTitle.trim(),
        remind: eventRemind
      }
    }));
    setEventTitle("");
    setReminderText("Event saved.");
  }
  function removeEvent(dateKey: string) {
    setMonthEvents((prev) => {
      const next = { ...prev };
      delete next[dateKey];
      return next;
    });
  }
  useEffect(() => {
    const todayKey = format(new Date(), "yyyy-MM-dd");
    const event = monthEvents[todayKey];
    if (!event || !event.remind) {
      setReminderText("");
      return;
    }
    setReminderText(`Reminder: ${event.title} is today (${format(new Date(), "MMM d")}).`);
  }, [monthEvents]);
  function handleCustomImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const imageDataUrl = reader.result;
      if (typeof imageDataUrl !== "string") {
        return;
      }
      setCustomMonthImages((prev) => ({
        ...prev,
        [currentMonthIndex]: imageDataUrl
      }));
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }
  function resetCurrentMonthImage() {
    setCustomMonthImages((prev) => {
      const next = { ...prev };
      delete next[currentMonthIndex];
      return next;
    });
  }

  const savedSelectionNotes = useMemo(() => {
    return Object.entries(rangeNotes)
      .filter(([, note]) => note.trim().length > 0)
      .sort(([keyA], [keyB]) => keyA.localeCompare(keyB));
  }, [rangeNotes]);
  const savedEvents = useMemo(() => {
    return Object.entries(monthEvents).sort(([a], [b]) => a.localeCompare(b));
  }, [monthEvents]);

  function getSelectionLabel(key: string): string {
    if (!key.includes("__")) {
      return format(new Date(key), "MMM d, yyyy");
    }
    const [startISO, endISO] = key.split("__");
    return `${format(new Date(startISO), "MMM d")} - ${format(new Date(endISO), "MMM d, yyyy")}`;
  }

  function jumpToSelection(key: string) {
    if (!key.includes("__")) {
      setRange({ start: new Date(key), end: null });
      return;
    }
    const [startISO, endISO] = key.split("__");
    setRange({ start: new Date(startISO), end: new Date(endISO) });
  }

  return (
    <main className={styles.page}>
      <section
        className={clsx(
          styles.calendarCard,
          monthTransition !== "idle" && styles.pageFlipping,
          monthTransition === "right" && styles.flipNext,
          monthTransition === "left" && styles.flipPrev
        )}
        style={cardStyle}
      >
        <div
          className={clsx(
            styles.hero,
            monthTransition !== "idle" && styles.monthAnimating,
            monthTransition === "right" && styles.slideRight,
            monthTransition === "left" && styles.slideLeft
          )}
        >
          <img
            src={monthHeroImage}
            alt="Mountain climbing scene"
          />
          <div className={styles.heroRibbon}>
            <span>{format(currentMonth, "yyyy")}</span>
            <h1>{format(currentMonth, "MMMM").toUpperCase()}</h1>
          </div>
          <div className={styles.photoActions}>
            <label className={styles.uploadPhotoButton}>
              Personalize Month Photo
              <input type="file" accept="image/*" onChange={handleCustomImageUpload} />
            </label>
            {customMonthImages[currentMonthIndex] && (
              <button type="button" className={styles.resetPhotoButton} onClick={resetCurrentMonthImage}>
                Use Default
              </button>
            )}
          </div>
        </div>

        <div className={styles.lowerSection}>
          <aside className={styles.notes}>
            <h2>Notes</h2>
            {reminderText && <p className={styles.reminderBanner}>{reminderText}</p>}
            <label htmlFor="month-note">Monthly memo</label>
            <textarea
              id="month-note"
              value={monthNote}
              onChange={(event) => setMonthNote(event.target.value)}
              placeholder="Write your month notes..."
            />

            <label htmlFor="range-note">Selected range memo</label>
            <textarea
              id="range-note"
              value={activeRangeNote}
              onChange={(event) => handleRangeNoteChange(event.target.value)}
              placeholder={
                activeRangeKey
                  ? "Write note for selected date or range..."
                  : "Select a date or range first..."
              }
              disabled={!activeRangeKey}
            />
            <label>Saved date/range notes</label>
            <div className={styles.savedNotesList}>
              {savedSelectionNotes.length === 0 ? (
                <p className={styles.emptySavedNotes}>No saved date/range notes this month.</p>
              ) : (
                savedSelectionNotes.map(([key, note]) => (
                  <button
                    key={key}
                    type="button"
                    className={clsx(styles.savedNoteItem, activeRangeKey === key && styles.savedNoteItemActive)}
                    onClick={() => jumpToSelection(key)}
                  >
                    <span className={styles.savedNoteTitle}>{getSelectionLabel(key)}</span>
                    <span className={styles.savedNotePreview}>{note}</span>
                  </button>
                ))
              )}
            </div>
            <label htmlFor="event-date">Special day / occasion</label>
            <input
              id="event-date"
              type="date"
              value={eventDate}
              min={format(monthStartDate, "yyyy-MM-dd")}
              max={format(monthEndDate, "yyyy-MM-dd")}
              className={styles.eventInput}
              onChange={(event) => setEventDate(event.target.value)}
            />
            <input
              type="text"
              value={eventTitle}
              className={styles.eventInput}
              placeholder="Event title (birthday, anniversary, meeting...)"
              onChange={(event) => setEventTitle(event.target.value)}
            />
            <label className={styles.remindCheckboxLabel}>
              <input
                type="checkbox"
                checked={eventRemind}
                onChange={(event) => setEventRemind(event.target.checked)}
              />
              Enable reminder for this day
            </label>
            <button type="button" className={styles.eventSaveButton} onClick={saveEvent}>
              Save Event
            </button>
            <div className={styles.savedEventsList}>
              {savedEvents.length === 0 ? (
                <p className={styles.emptySavedNotes}>No special days added this month.</p>
              ) : (
                savedEvents.map(([dateKey, data]) => (
                  <div key={dateKey} className={styles.savedEventItem}>
                    <button type="button" onClick={() => setRange({ start: new Date(dateKey), end: null })}>
                      {format(new Date(dateKey), "MMM d")} - {data.title}
                    </button>
                    <button type="button" onClick={() => removeEvent(dateKey)}>
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </aside>

          <section className={styles.calendarArea}>
            <header className={styles.toolbar}>
              <button type="button" onClick={() => navigateMonth("prev")}>
                Prev
              </button>
              <h2>{format(currentMonth, "MMMM yyyy")}</h2>
              <div className={styles.toolbarActions}>
                <button type="button" onClick={() => setCurrentMonth(new Date())}>
                  Today
                </button>
                <select
                  className={styles.themeSelect}
                  value={themeMode}
                  onChange={(event) => setThemeMode(event.target.value as ThemeMode)}
                  aria-label="Theme mode"
                >
                  <option value="auto">Theme: Auto</option>
                  <option value="ocean">Theme: Ocean</option>
                  <option value="sunset">Theme: Sunset</option>
                  <option value="forest">Theme: Forest</option>
                  <option value="plum">Theme: Plum</option>
                </select>
                <button type="button" onClick={() => navigateMonth("next")}>
                  Next
                </button>
              </div>
            </header>

            <div className={styles.weekdays}>
              {weekdayLabels.map((weekday) => (
                <span key={weekday}>{weekday}</span>
              ))}
            </div>

            <div className={styles.grid}>
              {days.map((day) => {
                const isMuted = !isSameMonth(day, currentMonth);
                const isStart = normalizedRange.start && isSameDay(day, normalizedRange.start);
                const isEnd = normalizedRange.end && isSameDay(day, normalizedRange.end);
                const dayOfWeek = day.getDay();
                const isWeekend = dayOfWeek === 0;
                const holidayLabel = isSameMonth(day, currentMonth) ? holidayMap[format(day, "MM-dd")] : undefined;
                const todayCell = isToday(day);
                const eventData = monthEvents[format(day, "yyyy-MM-dd")];
                const inRange =
                  normalizedRange.start &&
                  normalizedRange.end &&
                  (isSameDay(day, normalizedRange.start) || isAfter(day, normalizedRange.start)) &&
                  (isSameDay(day, normalizedRange.end) || isBefore(day, normalizedRange.end));

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => handleSelect(day)}
                    className={clsx(
                      styles.dayButton,
                      isWeekend && styles.weekend,
                      todayCell && styles.todayCell,
                      isMuted && styles.muted,
                      eventData && styles.eventDay,
                      inRange && styles.inRange,
                      isStart && styles.start,
                      isEnd && styles.end
                    )}
                    aria-label={format(day, "MMMM d, yyyy")}
                    title={
                      holidayLabel
                        ? `${holidayLabel} (${format(day, "MMM d")})`
                        : eventData
                          ? `Event: ${eventData.title}`
                          : todayCell
                            ? "Today"
                            : undefined
                    }
                  >
                    {format(day, "d")}
                    {holidayLabel && <span className={styles.holidayDot} aria-hidden="true" />}
                    {eventData && <span className={styles.eventDot} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <footer className={styles.footer}>
              <span>{rangeSummary}</span>
              <button type="button" onClick={() => setRange({ start: null, end: null })}>
                Clear
              </button>
            </footer>
            <section className={styles.infoGrid}>
              <article className={styles.infoCard}>
                <h3>National Holidays</h3>
                <ul className={styles.infoList}>
                  {Object.entries(holidayMap).map(([mdKey, label]) => {
                    const [month, day] = mdKey.split("-");
                    const holidayDate = new Date(currentMonth.getFullYear(), Number(month) - 1, Number(day));
                    return (
                      <li key={mdKey}>
                        <span>{format(holidayDate, "MMM d")}</span>
                        <strong>{label}</strong>
                      </li>
                    );
                  })}
                </ul>
              </article>
              <article className={styles.infoCard}>
                <h3>Month Events</h3>
                {savedEvents.length === 0 ? (
                  <p className={styles.infoEmpty}>No events saved for this month yet.</p>
                ) : (
                  <ul className={styles.infoList}>
                    {savedEvents.map(([dateKey, data]) => (
                      <li key={dateKey}>
                        <span>{format(new Date(dateKey), "MMM d")}</span>
                        <strong>
                          {data.title}
                          {data.remind ? " (reminder on)" : ""}
                        </strong>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </section>
          </section>
        </div>
      </section>
    </main>
  );
}
