"use client";

import { useActionState, useState } from "react";
import { saveHoursAction } from "@/app/actions/admin";
import { formatTime12, WEEKDAYS } from "@/lib/hours";
import type { ActionState, DayHours } from "@/lib/types";

export function AdminHoursManager({ hours }: { hours: DayHours[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    saveHoursAction,
    {},
  );
  const [closedDays, setClosedDays] = useState<Record<string, boolean>>(
    Object.fromEntries(hours.map((h) => [h.day, h.closed])),
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-espresso">
          Opening &amp; closing hours
        </h2>
        <p className="mt-1 text-sm text-cocoa/70">
          Set the times customers see on the Hours page and the slots offered when
          booking a table. All times are IST.
        </p>
      </div>

      <form
        action={action}
        className="overflow-hidden rounded-3xl border border-espresso/10 bg-paper shadow-soft"
      >
        <div className="divide-y divide-espresso/8">
          {WEEKDAYS.map((day) => {
            const row = hours.find((h) => h.day === day);
            const closed = closedDays[day] ?? false;
            return (
              <div
                key={day}
                className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-7"
              >
                <label className="flex w-32 shrink-0 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    name={`closed_${day}`}
                    checked={closed}
                    onChange={(e) =>
                      setClosedDays((prev) => ({ ...prev, [day]: e.target.checked }))
                    }
                    className="h-4 w-4 accent-terracotta"
                  />
                  <span className="font-display text-lg font-semibold text-espresso">
                    {day}
                  </span>
                </label>

                {closed ? (
                  <span className="text-sm font-semibold uppercase tracking-wider text-terracotta">
                    Closed
                  </span>
                ) : (
                  <div className="flex flex-1 flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cocoa/65">
                      Open
                      <input
                        type="time"
                        name={`open_${day}`}
                        defaultValue={row?.open ?? "08:30"}
                        required
                        className="rounded-xl border border-espresso/15 bg-cream px-3 py-2 text-sm font-medium text-espresso focus:border-terracotta focus:outline-none"
                      />
                    </label>
                    <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cocoa/65">
                      Close
                      <input
                        type="time"
                        name={`close_${day}`}
                        defaultValue={row?.close ?? "22:30"}
                        required
                        className="rounded-xl border border-espresso/15 bg-cream px-3 py-2 text-sm font-medium text-espresso focus:border-terracotta focus:outline-none"
                      />
                    </label>
                    <span className="ml-auto hidden text-xs text-cocoa/55 sm:inline">
                      Last seating {formatTime12(row?.close ?? "22:30")} minus 45 min
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-espresso/10 bg-sand/40 px-5 py-5 sm:px-7">
          <div>
            {state.success && (
              <p className="text-sm font-semibold text-sage-dark">{state.success}</p>
            )}
            {state.error && (
              <p className="text-sm font-semibold text-terracotta">{state.error}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-espresso px-8 py-3 text-sm font-semibold text-cream transition hover:bg-cocoa disabled:opacity-50"
          >
            {pending ? "Saving…" : "Save hours"}
          </button>
        </div>
      </form>
    </div>
  );
}
