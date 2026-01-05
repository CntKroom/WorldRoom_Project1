/**
 * Timezone Utility Library
 * 
 * All dates in the application are stored and processed in UTC.
 * This library provides utilities for converting UTC dates to local time for display only.
 * 
 * IMPORTANT: Never use client time for business logic. All calculations must use UTC.
 */

import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday, differenceInMinutes, differenceInHours, differenceInDays, differenceInMonths } from "date-fns";
import { fr } from "date-fns/locale";

/**
 * Get the user's current timezone identifier
 * E.g., "Europe/Paris", "America/New_York"
 */
export const getUserTimezone = (): string => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

/**
 * Parse an ISO string (UTC) to a Date object
 * The Date object will represent the same instant in time,
 * and when displayed, will automatically convert to local time.
 */
export const parseUTC = (isoString: string | null | undefined): Date | null => {
  if (!isoString) return null;
  const date = new Date(isoString);
  return isNaN(date.getTime()) ? null : date;
};

/**
 * Convert a local Date to UTC ISO string for storage
 * Use this when sending dates to the server
 */
export const toUTCString = (date: Date): string => {
  return date.toISOString();
};

/**
 * Format a UTC date string for display in the user's local timezone
 * Uses date-fns format with French locale
 */
export const formatLocalDate = (
  isoString: string | null | undefined,
  formatStr: string = "d MMMM yyyy"
): string => {
  const date = parseUTC(isoString);
  if (!date) return "Date inconnue";
  return format(date, formatStr, { locale: fr });
};

/**
 * Format a UTC date string with time for display
 */
export const formatLocalDateTime = (
  isoString: string | null | undefined,
  formatStr: string = "d MMMM yyyy 'à' HH:mm"
): string => {
  const date = parseUTC(isoString);
  if (!date) return "Date inconnue";
  return format(date, formatStr, { locale: fr });
};

/**
 * Format time only from a UTC date string
 */
export const formatLocalTime = (
  isoString: string | null | undefined,
  formatStr: string = "HH:mm"
): string => {
  const date = parseUTC(isoString);
  if (!date) return "";
  return format(date, formatStr, { locale: fr });
};

/**
 * Get a human-readable relative date label (Aujourd'hui, Demain, etc.)
 * Falls back to full date format if not today/tomorrow
 */
export const getRelativeDateLabel = (
  isoString: string | null | undefined,
  fullFormat: string = "EEEE d MMMM"
): string => {
  const date = parseUTC(isoString);
  if (!date) return "Date inconnue";
  
  if (isToday(date)) return "Aujourd'hui";
  if (isTomorrow(date)) return "Demain";
  if (isYesterday(date)) return "Hier";
  
  return format(date, fullFormat, { locale: fr });
};

/**
 * Format a relative time (e.g., "il y a 5 minutes")
 */
export const formatRelativeTime = (
  isoString: string | null | undefined,
  addSuffix: boolean = true
): string => {
  const date = parseUTC(isoString);
  if (!date) return "";
  return formatDistanceToNow(date, { locale: fr, addSuffix });
};

/**
 * Calculate remaining time from now to a future date
 * Returns a formatted string like "2j 5h", "3h 30min", "45min"
 */
export const formatRemainingTime = (
  isoString: string | null | undefined
): string => {
  const date = parseUTC(isoString);
  if (!date) return "";
  
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  
  if (diffMs <= 0) return "Expiré";
  
  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const totalMonths = Math.floor(totalDays / 30);
  
  if (totalMonths >= 1) {
    const remainingDays = totalDays % 30;
    if (remainingDays > 0) {
      return `${totalMonths} mois ${remainingDays}j`;
    }
    return `${totalMonths} mois`;
  }
  
  if (totalDays >= 1) {
    const remainingHours = totalHours % 24;
    if (remainingHours > 0) {
      return `${totalDays}j ${remainingHours}h`;
    }
    return `${totalDays} jour${totalDays > 1 ? "s" : ""}`;
  }
  
  if (totalHours >= 1) {
    const remainingMinutes = totalMinutes % 60;
    if (remainingMinutes > 0) {
      return `${totalHours}h ${remainingMinutes}min`;
    }
    return `${totalHours}h`;
  }
  
  return `${totalMinutes}min`;
};

/**
 * Check if a date has expired (is in the past)
 */
export const isExpired = (isoString: string | null | undefined): boolean => {
  const date = parseUTC(isoString);
  if (!date) return true;
  return date.getTime() < Date.now();
};

/**
 * Check if a date is within the next N minutes
 */
export const isWithinMinutes = (
  isoString: string | null | undefined,
  minutes: number
): boolean => {
  const date = parseUTC(isoString);
  if (!date) return false;
  const diff = date.getTime() - Date.now();
  return diff > 0 && diff <= minutes * 60 * 1000;
};

/**
 * Format a duration in seconds to a human-readable string
 */
export const formatDuration = (seconds: number | null | undefined): string => {
  if (!seconds || seconds <= 0) return "0min";
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    if (minutes > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${hours}h`;
  }
  
  return `${minutes}min`;
};

/**
 * Get the start of today in the user's local timezone as UTC
 */
export const getLocalTodayStartUTC = (): Date => {
  const now = new Date();
  const localMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return localMidnight;
};

/**
 * Combine a local date and time string into a Date object
 * Used for scheduling forms where user inputs local date/time
 */
export const combineLocalDateTime = (
  date: Date,
  timeString: string // Format: "HH:mm"
): Date => {
  const [hours, minutes] = timeString.split(":").map(Number);
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
};
