import { useEffect, useState, useRef } from "react";
import "../assets/css/Calendar.css";
import { journalData } from "../data/journalData";
import JournalModal from "./JournalModal";
import type { Day, Week } from "../types";
import JournalCalendarEntry from "./JournalCalendarEntry";

const Calendar = () => {
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const [selectedJournal, setSelectedJournal] = useState<any | null>(null);
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [currentMonth, setCurrentMonth] = useState<{
    month: number;
    year: number;
  } | null>(null);

  const weeksRef = useRef<Week[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastScrollTop = useRef(0);

  function makeDay(date: Date, baseMonth: number, baseYear: number): Day {
    const today = new Date();
    return {
      date,
      month: date.getMonth(),
      year: date.getFullYear(),
      isCurrentMonth:
        date.getMonth() === baseMonth && date.getFullYear() === baseYear,
      isToday: date.toDateString() === today.toDateString(),
    };
  }

  function generateWeeks(
    startDate: Date,
    totalDays: number,
    baseMonth: number,
    baseYear: number
  ): Week[] {
    const allDays: Day[] = Array.from({ length: totalDays }, (_, i) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      return makeDay(d, baseMonth, baseYear);
    });

    const result: Week[] = [];
    for (let i = 0; i < allDays.length; i += 7) {
      result.push(allDays.slice(i, i + 7));
    }
    return result;
  }

  useEffect(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const startDayOfWeek = firstDayOfMonth.getDay();
    const startDate = new Date(year, month, 1 - startDayOfWeek);

    const initialWeeks = generateWeeks(startDate, 35, month, year);
    setWeeks(initialWeeks);
  }, []);

  useEffect(() => {
    weeksRef.current = weeks;
  }, [weeks]);

  const updateVisibleMonth = () => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const { scrollTop, clientHeight } = container;
    console.log(scrollTop, clientHeight);

    const rows = Array.from(container.querySelectorAll(".calendar-row"));
    const counts: Record<string, number> = {};

    rows.forEach((row) => {
      const rect = row.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      if (rect.bottom > containerRect.top && rect.top < containerRect.bottom) {
        const cells = row.querySelectorAll(".calendar-cell");
        cells.forEach((cell) => {
          const dateStr = (cell as HTMLElement).dataset.date;
          if (dateStr) {
            const date = new Date(dateStr);
            const key = `${date.getFullYear()}-${date.getMonth()}`;
            counts[key] = (counts[key] || 0) + 1;
          }
        });
      }
    });

    let maxKey: string | null = null;
    let maxVal = 0;
    Object.entries(counts).forEach(([key, val]) => {
      if (val > maxVal) {
        maxVal = val;
        maxKey = key;
      }
    });

    if (maxKey) {
      const [year, month] = (maxKey as string).split("-").map(Number);
      setCurrentMonth({ year, month });
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.addEventListener("scroll", updateVisibleMonth);
    updateVisibleMonth();
    return () => container.removeEventListener("scroll", updateVisibleMonth);
  }, []);

  useEffect(() => {
    updateVisibleMonth();
  }, [weeks]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, clientHeight, scrollHeight } = containerRef.current;

    if (scrollTop + clientHeight >= scrollHeight - 50) {
      const lastDay = weeksRef.current[weeksRef.current.length - 1][6].date;
      const nextStart = new Date(lastDay);
      nextStart.setDate(lastDay.getDate() + 1);

      const baseMonth = nextStart.getMonth();
      const baseYear = nextStart.getFullYear();

      const newWeeks = generateWeeks(nextStart, 28, baseMonth, baseYear);
      const updated = [...weeksRef.current, ...newWeeks];

      weeksRef.current = updated;
      setWeeks(updated);
    }

    if (scrollTop <= 50 && lastScrollTop.current >= scrollTop) {
      const firstDay = weeksRef.current[0][0].date;
      const prevStart = new Date(firstDay);
      prevStart.setDate(firstDay.getDate() - 7);

      const baseMonth = prevStart.getMonth();
      const baseYear = prevStart.getFullYear();

      const newWeeks = generateWeeks(prevStart, 7, baseMonth, baseYear);
      const updated = [...newWeeks, ...weeksRef.current];

      weeksRef.current = updated;
      setWeeks(updated);
    }

    lastScrollTop.current = scrollTop;
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (containerRef.current?.scrollTop === 0 && e.deltaY < 0) {
      handleScroll();
    }
  };

  const handleTouchMove = (() => {
    let lastY = 0;
    return (e: React.TouchEvent) => {
      const touch = e.touches[0];
      if (containerRef.current?.scrollTop === 0 && touch.clientY > lastY) {
        handleScroll();
      }
      lastY = touch.clientY;
    };
  })();

  const findJournalForDate = (day: Day) => {
    const dStr = day.date.toLocaleDateString("en-GB");
    return journalData.find((j) => j.date === dStr);
  };

  return (
    <>
      {currentMonth && (
        <div className="current-month-banner">
          {new Date(currentMonth.year, currentMonth.month).toLocaleString(
            "default",
            { month: "long", year: "numeric" }
          )}
        </div>
      )}

      <div className="days-row">
        {weekDays.map((d) => (
          <div key={d} className="day-label">
            {d}
          </div>
        ))}
      </div>
      <div
        className="calendar-scroll-container"
        ref={containerRef}
        onScroll={handleScroll}
        onWheel={handleWheel}
        onTouchMove={handleTouchMove}
      >
        <div className="calendar-grid">
          {weeks.map((week, i) => (
            <div className="calendar-row" key={i}>
              {week.map((day, j) => {
                const journal = findJournalForDate(day);
                const isFirstDay = day.date.getDate() === 1;
                return (
                  <div
                    key={j}
                    data-date={day.date.toISOString()}
                    className={`calendar-cell 
                      ${!day.isCurrentMonth ? "disabled" : ""} 
                      ${day.isToday ? "today" : ""}`}
                  >
                    <span
                      className={`date-number ${isFirstDay ? "first-day" : ""}`}
                    >
                      {isFirstDay
                        ? `${day.date.getDate()} ${day.date.toLocaleString(
                            "default",
                            { month: "short" }
                          )}`
                        : day.date.getDate()}
                    </span>

                    {journal && (
                      <JournalCalendarEntry
                        journal={journal}
                        setSelectedJournal={setSelectedJournal}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <JournalModal
        selectedJournal={selectedJournal}
        onClose={() => setSelectedJournal(null)}
      />
    </>
  );
};

export default Calendar;
