"use client";

import { useState, useMemo } from "react";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment";
import { toast } from "sonner";
import { CalendarPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useGetCalendarRangeQuery,
  type CalendarBooking,
} from "@/app/redux/fetchers/calendar/calendarApi";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./calendar.css";
import { ChevronLeft, ChevronRight } from "lucide-react";

const localizer = momentLocalizer(moment);

type RBCEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: CalendarBooking;
};

const statusColor: Record<string, string> = {
  PENDING: "#eab308",
  CONFIRMED: "#22c55e",
  DELIVERED: "#3b82f6",
  CANCELLED: "#ef4444",
};

function AgendaDate({ day, label }: { day: Date; label: string }) {
  const today = new Date();
  const isToday = day.toDateString() === today.toDateString();
  const tmr = new Date(today);
  tmr.setDate(tmr.getDate() + 1);
  const isTomorrow = day.toDateString() === tmr.toDateString();
  return (
    <div className="flex items-center gap-3 py-1">
      <div
        className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg ${
          isToday
            ? "bg-orange-500 text-white"
            : "bg-neutral-800 text-foreground border border-neutral-700"
        }`}
      >
        <span className="text-lg font-bold leading-none">
          {day.getDate()}
        </span>
        <span className="text-[9px] uppercase tracking-wider opacity-80 mt-0.5">
          {day.toLocaleString("en-US", { month: "short" })}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
          {day.toLocaleString("en-US", { weekday: "short" })}
        </span>
        {(isToday || isTomorrow) && (
          <span
            className={`text-[10px] font-bold uppercase tracking-wider ${
              isToday ? "text-orange-500" : "text-blue-400"
            }`}
          >
            {isToday ? "Today" : "Tomorrow"}
          </span>
        )}
      </div>
    </div>
  );
}

function AgendaTime({ event }: { event: RBCEvent }) {
  const start = event.start;
  const end = event.end;
  const fmt = (d: Date) =>
    d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-neutral-800 border border-neutral-700 px-3 py-1.5 text-xs font-mono">
      <span>{fmt(start)}</span>
      <span className="text-muted-foreground">→</span>
      <span>{fmt(end)}</span>
    </div>
  );
}

function AgendaEvent({ event }: { event: RBCEvent }) {
  const color = statusColor[event.resource.status] || "#64748b";
  const customer =
    event.resource.user?.name || event.resource.customerName || "Customer";
  const service = event.resource.service?.title || "Booking";
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="w-1 h-10 rounded-full flex-shrink-0"
          style={{ backgroundColor: color, boxShadow: `0 0 12px ${color}` }}
        />
        <div className="flex flex-col min-w-0">
          <span className="font-semibold text-sm truncate">{service}</span>
          <span className="text-xs text-muted-foreground truncate">
            {customer}
          </span>
        </div>
      </div>
      <span
        className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white flex-shrink-0"
        style={{ backgroundColor: color }}
      >
        {event.resource.status}
      </span>
    </div>
  );
}

function formatAgendaLabel(raw: string): { main: string; sub: string } | null {
  // Match "MM/DD/YYYY – MM/DD/YYYY" w/ en-dash
  const m = raw.match(
    /(\d{1,2})\/(\d{1,2})\/(\d{4})\s*[–-]\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/,
  );
  if (!m) return null;
  const start = new Date(`${m[3]}-${m[1]}-${m[2]}`);
  const end = new Date(`${m[6]}-${m[4]}-${m[5]}`);
  const fmtMD = (d: Date) =>
    d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const sameYear = start.getFullYear() === end.getFullYear();
  const main = sameYear
    ? `${fmtMD(start)} — ${fmtMD(end)}`
    : `${fmtMD(start)}, ${start.getFullYear()} — ${fmtMD(end)}, ${end.getFullYear()}`;
  const days = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  const sub = sameYear
    ? `${start.getFullYear()} · ${days} days`
    : `${days} days`;
  return { main, sub };
}

function CustomToolbar({ label, onNavigate, onView, view }: any) {
  const agendaLabel =
    view === "agenda" ? formatAgendaLabel(String(label)) : null;
  return (
    <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onNavigate("TODAY")}
          className="rounded-md border bg-card px-3 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-muted transition"
        >
          Today
        </button>
        <button
          onClick={() => onNavigate("PREV")}
          className="rounded-md border bg-card w-8 h-8 inline-flex items-center justify-center hover:bg-muted transition"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => onNavigate("NEXT")}
          className="rounded-md border bg-card w-8 h-8 inline-flex items-center justify-center hover:bg-muted transition"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {agendaLabel ? (
        <div className="flex flex-col items-center">
          <div className="text-xl font-bold tracking-tight">
            {agendaLabel.main}
          </div>
          <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold mt-0.5">
            {agendaLabel.sub}
          </div>
        </div>
      ) : (
        <div className="text-xl font-bold tracking-tight">{label}</div>
      )}

      <div className="inline-flex rounded-md border bg-card overflow-hidden">
        {["month", "week", "agenda"].map((v) => (
          <button
            key={v}
            onClick={() => onView(v)}
            className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              view === v
                ? "bg-orange-500 text-white"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

const ALL_STATUSES = ["PENDING", "CONFIRMED", "DELIVERED", "CANCELLED"];

function fmtGcalDate(d: Date): string {
  // YYYYMMDDTHHMMSSZ (UTC)
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

function buildGcalUrl(b: CalendarBooking): string {
  const start = new Date(b.date);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const customer =
    b.user?.name || b.customerName || b.user?.email || "Customer";
  const contact = [b.customerPhone, b.customerEmail || b.user?.email]
    .filter(Boolean)
    .join(" / ");
  const title = `${b.service?.title || "Booking"} — ${customer}`;
  const details = [
    `Customer: ${customer}`,
    contact ? `Contact: ${contact}` : null,
    b.notes ? `Notes: ${b.notes}` : null,
    `Booking ID: ${b.id}`,
  ]
    .filter(Boolean)
    .join("\n");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmtGcalDate(start)}/${fmtGcalDate(end)}`,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function CalendarPage() {
  const [range, setRange] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    return { start, end };
  });
  const [view, setView] = useState<any>(Views.MONTH);
  const [date, setDate] = useState(new Date());
  const [activeStatuses, setActiveStatuses] = useState<Set<string>>(
    new Set(ALL_STATUSES),
  );

  const { data, isFetching } = useGetCalendarRangeQuery({
    start: range.start.toISOString(),
    end: range.end.toISOString(),
  });

  const [dayPicked, setDayPicked] = useState<Date | null>(null);

  const events: RBCEvent[] = useMemo(() => {
    const list = data?.data || [];
    return list
      .filter((b) => activeStatuses.has(b.status))
      .map((b, i) => {
        const start = new Date(b.date);
        const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
        const customer = b.user?.name || b.customerName || "Customer";
        const base = b.eventName || b.service?.title || "Booking";
        const title = `${base} — ${customer}`;
        return {
          id: b.eventId || `${b.id}-${i}`,
          title,
          start,
          end,
          resource: b,
        };
      });
  }, [data, activeStatuses]);

  const eventsForDay = useMemo(() => {
    if (!dayPicked) return [];
    const dayStr = dayPicked.toDateString();
    return events.filter((e) => e.start.toDateString() === dayStr);
  }, [dayPicked, events]);

  const eventStyleGetter = (event: RBCEvent) => {
    const color = statusColor[event.resource.status] || "#64748b";
    if (view === Views.AGENDA) {
      // Agenda uses custom row component — no banner bg
      return { style: { backgroundColor: "transparent", color: "inherit" } };
    }
    return {
      style: {
        backgroundColor: color,
        borderRadius: 6,
        opacity: 0.95,
        color: "white",
        border: "none",
      },
    };
  };

  const onRangeChange = (newRange: Date[] | { start: Date; end: Date }) => {
    if (Array.isArray(newRange)) {
      setRange({
        start: newRange[0],
        end: newRange[newRange.length - 1] || newRange[0],
      });
    } else {
      setRange(newRange);
    }
  };

  const onAddToGcal = (b: CalendarBooking) => {
    window.open(buildGcalUrl(b), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Calendar</h1>
          <p className="text-sm text-muted-foreground">
            Click a day to see bookings and push to Google Calendar.
          </p>
        </div>
        {isFetching && (
          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[10px]">
        {ALL_STATUSES.map((s) => {
          const c = statusColor[s];
          const count = (data?.data || []).filter((b) => b.status === s).length;
          const on = activeStatuses.has(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => {
                const next = new Set(activeStatuses);
                if (next.has(s)) next.delete(s);
                else next.add(s);
                setActiveStatuses(next);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-semibold uppercase tracking-wider transition ${
                on
                  ? "bg-card border-border text-foreground"
                  : "bg-transparent border-border/50 text-muted-foreground/50 line-through"
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: c, opacity: on ? 1 : 0.3 }}
              />
              {s}
              <span
                className={`ml-1 rounded-full px-1.5 py-0.5 text-[9px] ${
                  on ? "bg-muted" : "bg-muted/30"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ height: 760 }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          views={[Views.MONTH, Views.WEEK, Views.AGENDA]}
          view={view}
          onView={setView}
          date={date}
          onNavigate={setDate}
          eventPropGetter={eventStyleGetter}
          onSelectEvent={(e) => setDayPicked(new Date((e as any).start))}
          onSelectSlot={(slot) => setDayPicked(new Date(slot.start as Date))}
          selectable
          onRangeChange={onRangeChange as any}
          popup
          components={{
            toolbar: CustomToolbar,
            agenda: {
              event: AgendaEvent as any,
              date: AgendaDate as any,
              time: AgendaTime as any,
            },
          }}
        />
      </div>

      <Dialog open={!!dayPicked} onOpenChange={() => setDayPicked(null)}>
        <DialogContent className="sm:max-w-xl !bg-neutral-900 border-2 border-neutral-700">
          <DialogHeader>
            <DialogTitle>
              {dayPicked?.toLocaleDateString("en-GB", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {eventsForDay.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No bookings for this day.
              </p>
            ) : (
              eventsForDay.map((e) => {
                const b = e.resource;
                const onCal = !!b.gcalEventId;
                return (
                  <div
                    key={e.id}
                    className="rounded-md border bg-muted/30 p-3 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm truncate">
                          {b.service?.title || "Booking"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {b.user?.name || b.customerName} ·{" "}
                          {new Date(b.date).toLocaleTimeString("en-GB", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                        {(b.customerPhone || b.customerEmail) && (
                          <div className="text-[10px] text-muted-foreground truncate">
                            {b.customerPhone}
                            {b.customerPhone && b.customerEmail ? " · " : ""}
                            {b.customerEmail}
                          </div>
                        )}
                        {b.notes && (
                          <div className="text-[11px] mt-1 italic">
                            {b.notes}
                          </div>
                        )}
                      </div>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded text-white"
                        style={{
                          backgroundColor:
                            statusColor[b.status] || "#64748b",
                        }}
                      >
                        {b.status}
                      </span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Button size="sm" onClick={() => onAddToGcal(b)}>
                        <CalendarPlus className="w-3.5 h-3.5 mr-1.5" />
                        Add to Google Calendar
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
