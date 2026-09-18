// =========================================================
// UTILITY: eventDateUtils
// Dynamically evaluates event date and time windows
// Determines whether an event is Live Now, Passed, or Upcoming
// =========================================================

const MONTH_MAP = {
  JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
  JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11
};

/**
 * Parses a 12-hour or 24-hour time string into hours and minutes
 * @param {string} timeStr - e.g. "07:00 PM", "11 PM", "9 AM", "11:30 AM"
 * @returns {{ hours: number, minutes: number, hasMeridiem: boolean } | null}
 */
export function parseTimeString(timeStr) {
  if (!timeStr) return null;
  const cleaned = timeStr.trim().replace(/onwards?/i, '').trim();
  const match = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = match[2] ? parseInt(match[2], 10) : 0;
  const meridiem = (match[3] || '').toUpperCase();

  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;

  return { hours, minutes, hasMeridiem: Boolean(meridiem) };
}

/**
 * Calculates start and end Date objects for an event
 * @param {Object} event - Event object containing date, time, day, month
 * @returns {{ start: Date, end: Date } | null}
 */
export function getEventTimeWindow(event) {
  if (!event || !event.date) return null;

  // Normalize en-dash (\u2013) and em-dash (\u2014) to standard hyphen
  const dateStr = event.date.replace(/[\u2013\u2014]/g, '-').trim();
  const timeStr = (event.time || '').replace(/[\u2013\u2014]/g, '-').trim();

  let startYear = new Date().getFullYear();
  let startMonth = 8; // Default Sep
  let startDay = 1;
  let endYear = startYear;
  let endMonth = startMonth;
  let endDay = startDay;

  // Format 1: Multi-day range (e.g. "Thu-Sat, Sep 17-19, 2026")
  const multiDayMatch = dateStr.match(/[A-Za-z\-]+,\s*([A-Za-z]{3})\s*(\d{1,2})\s*-\s*(\d{1,2}),\s*(\d{4})/);
  // Format 2: Single date (e.g. "Sat, Sep 12, 2026")
  const singleDayMatch = dateStr.match(/[A-Za-z]+,\s*([A-Za-z]{3})\s*(\d{1,2}),\s*(\d{4})/);

  if (multiDayMatch) {
    const m = MONTH_MAP[multiDayMatch[1].toUpperCase()] ?? 8;
    startMonth = endMonth = m;
    startDay = parseInt(multiDayMatch[2], 10);
    endDay = parseInt(multiDayMatch[3], 10);
    startYear = endYear = parseInt(multiDayMatch[4], 10);
  } else if (singleDayMatch) {
    const m = MONTH_MAP[singleDayMatch[1].toUpperCase()] ?? 8;
    startMonth = endMonth = m;
    startDay = endDay = parseInt(singleDayMatch[2], 10);
    startYear = endYear = parseInt(singleDayMatch[3], 10);
  } else if (event.day && event.month) {
    const m = MONTH_MAP[event.month.toUpperCase()] ?? 8;
    startMonth = endMonth = m;
    startDay = endDay = parseInt(event.day, 10);
  }

  let startHours = 9;
  let startMinutes = 0;
  let endHours = 22;
  let endMinutes = 0;
  let crossesMidnight = false;

  if (/all day/i.test(timeStr)) {
    startHours = 0;
    startMinutes = 0;
    endHours = 23;
    endMinutes = 59;
  } else if (/multiple shows daily/i.test(timeStr)) {
    startHours = 9;
    startMinutes = 0;
    endHours = 22;
    endMinutes = 0;
  } else if (/tba/i.test(timeStr)) {
    startHours = 10;
    startMinutes = 0;
    endHours = 22;
    endMinutes = 0;
  } else if (timeStr.includes('-')) {
    const parts = timeStr.split('-');
    const tStart = parseTimeString(parts[0]);
    const tEnd = parseTimeString(parts[1]);

    if (tStart && tEnd) {
      let sHours = tStart.hours;
      // Handle cases like "9 - 6 PM" where start inherits PM context
      if (!tStart.hasMeridiem && tEnd.hasMeridiem) {
        if (sHours < 12 && tEnd.hours >= 12 && sHours < 7) {
          sHours += 12;
        }
      }
      startHours = sHours;
      startMinutes = tStart.minutes;
      endHours = tEnd.hours;
      endMinutes = tEnd.minutes;

      // When an event spans across midnight (e.g. 11:00 PM to 02:00 AM)
      if (endHours < startHours || (endHours === startHours && endMinutes < startMinutes)) {
        crossesMidnight = true;
      }
    } else if (tStart) {
      startHours = tStart.hours;
      startMinutes = tStart.minutes;
      endHours = Math.min(23, startHours + 3);
      endMinutes = startMinutes;
    }
  } else {
    const t = parseTimeString(timeStr);
    if (t) {
      startHours = t.hours;
      startMinutes = t.minutes;
      // Default duration for single start times (e.g. concert 3-4 hours)
      endHours = Math.min(23, startHours + 4);
      endMinutes = startMinutes;
    }
  }

  const start = new Date(startYear, startMonth, startDay, startHours, startMinutes, 0);
  const end = new Date(endYear, endMonth, crossesMidnight ? endDay + 1 : endDay, endHours, endMinutes, 0);

  return { start, end };
}

/**
 * Returns true if the event is happening at the current moment
 * @param {Object} event - Event object
 * @param {Date} [now] - Reference date (defaults to new Date())
 * @returns {boolean}
 */
export function isEventLive(event, now = new Date()) {
  const window = getEventTimeWindow(event);
  if (!window) return false;
  return now >= window.start && now <= window.end;
}

/**
 * Returns true if the event has already finished
 * @param {Object} event - Event object
 * @param {Date} [now] - Reference date (defaults to new Date())
 * @returns {boolean}
 */
export function isEventPassed(event, now = new Date()) {
  const window = getEventTimeWindow(event);
  if (!window) return false;
  return now > window.end;
}

/**
 * Returns true if the event is in the future
 * @param {Object} event - Event object
 * @param {Date} [now] - Reference date (defaults to new Date())
 * @returns {boolean}
 */
export function isEventUpcoming(event, now = new Date()) {
  const window = getEventTimeWindow(event);
  if (!window) return false;
  return now < window.start;
}
