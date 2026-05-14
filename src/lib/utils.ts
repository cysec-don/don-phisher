// =============================================================================
// Don Phisher - Enterprise Security Awareness & Ethical Phishing Simulation Platform
// Utility Functions
// =============================================================================

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { RISK_THRESHOLDS } from '@/lib/constants';

// =============================================================================
// Tailwind / CSS Utilities
// =============================================================================

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// =============================================================================
// Risk Score Utilities
// =============================================================================

/**
 * Returns the risk level based on a numeric score (0-100).
 */
export function getRiskLevel(score: number): 'critical' | 'high' | 'medium' | 'low' {
  if (score >= RISK_THRESHOLDS.critical.min) return 'critical';
  if (score >= RISK_THRESHOLDS.high.min) return 'high';
  if (score >= RISK_THRESHOLDS.medium.min) return 'medium';
  return 'low';
}

/**
 * Returns a Tailwind text color class based on a numeric risk score.
 */
export function formatRiskScore(score: number): string {
  const level = getRiskLevel(score);
  const colorMap: Record<string, string> = {
    critical: 'text-red-400',
    high: 'text-orange-400',
    medium: 'text-yellow-400',
    low: 'text-green-400',
  };
  return colorMap[level];
}

/**
 * Returns background + text color classes for risk badge styling.
 */
export function getRiskScoreBg(score: number): string {
  const level = getRiskLevel(score);
  const bgMap: Record<string, string> = {
    critical: 'bg-red-500/20 text-red-400',
    high: 'bg-orange-500/20 text-orange-400',
    medium: 'bg-yellow-500/20 text-yellow-400',
    low: 'bg-green-500/20 text-green-400',
  };
  return bgMap[level];
}

// =============================================================================
// Status Color Utilities
// =============================================================================

/**
 * Returns Tailwind color classes for a campaign status badge.
 */
export function getCampaignStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    draft: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    pending_approval: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    approved: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    scheduled: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    running: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    paused: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    completed: 'bg-green-500/20 text-green-400 border-green-500/30',
    cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
  };
  return colorMap[status] ?? 'bg-gray-500/20 text-gray-400 border-gray-500/30';
}

/**
 * Returns Tailwind color classes for a user status badge.
 */
export function getUserStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    active: 'bg-green-500/20 text-green-400',
    suspended: 'bg-yellow-500/20 text-yellow-400',
    locked: 'bg-red-500/20 text-red-400',
  };
  return colorMap[status] ?? 'bg-gray-500/20 text-gray-400';
}

/**
 * Generic status color utility that handles multiple entity types.
 */
export function getStatusColor(status: string, entity?: 'campaign' | 'user' | 'integration' | 'report' | 'compliance'): string {
  switch (entity) {
    case 'campaign':
      return getCampaignStatusColor(status);
    case 'user':
      return getUserStatusColor(status);
    case 'integration': {
      const intMap: Record<string, string> = {
        active: 'bg-green-500/20 text-green-400',
        inactive: 'bg-gray-500/20 text-gray-400',
        error: 'bg-red-500/20 text-red-400',
      };
      return intMap[status] ?? 'bg-gray-500/20 text-gray-400';
    }
    case 'report': {
      const reportMap: Record<string, string> = {
        generating: 'bg-yellow-500/20 text-yellow-400',
        ready: 'bg-green-500/20 text-green-400',
        failed: 'bg-red-500/20 text-red-400',
      };
      return reportMap[status] ?? 'bg-gray-500/20 text-gray-400';
    }
    case 'compliance': {
      const compMap: Record<string, string> = {
        compliant: 'bg-green-500/20 text-green-400 border-green-500/30',
        warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        violation: 'bg-red-500/20 text-red-400 border-red-500/30',
        remediation_required: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      };
      return compMap[status] ?? 'bg-gray-500/20 text-gray-400';
    }
    default:
      return getCampaignStatusColor(status);
  }
}

// =============================================================================
// Date Formatting Utilities
// =============================================================================

/**
 * Formats an ISO date string into a human-readable date.
 */
export function formatDate(date: string): string {
  try {
    return format(parseISO(date), 'MMM d, yyyy');
  } catch {
    return date;
  }
}

/**
 * Formats an ISO date string into a human-readable date and time.
 */
export function formatDateTime(date: string): string {
  try {
    return format(parseISO(date), 'MMM d, yyyy h:mm a');
  } catch {
    return date;
  }
}

/**
 * Returns a relative time string (e.g., "3 hours ago", "2 days ago").
 */
export function formatRelativeTime(date: string): string {
  try {
    return formatDistanceToNow(parseISO(date), { addSuffix: true });
  } catch {
    return date;
  }
}

/**
 * Formats an ISO date string into a short date format.
 */
export function formatShortDate(date: string): string {
  try {
    return format(parseISO(date), 'MMM d');
  } catch {
    return date;
  }
}

// =============================================================================
// Number & Percentage Formatting
// =============================================================================

/**
 * Formats a number as a percentage string with one decimal place.
 */
export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

/**
 * Formats a large number with commas for readability.
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

/**
 * Formats a number as a compact representation (e.g., 1.2K, 3.4M).
 */
export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Calculates a percentage from numerator and denominator, handling division by zero.
 */
export function calculatePercentage(numerator: number, denominator: number): number {
  if (denominator === 0) return 0;
  return (numerator / denominator) * 100;
}

// =============================================================================
// Duration Formatting
// =============================================================================

/**
 * Formats minutes into a human-readable duration string.
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

// =============================================================================
// String Utilities
// =============================================================================

/**
 * Converts a snake_case string to Title Case.
 */
export function snakeToTitle(str: string): string {
  return str
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Truncates a string to a maximum length, adding ellipsis if needed.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

/**
 * Generates initials from a name string (up to 2 characters).
 */
export function getInitials(name?: string | null): string {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

// =============================================================================
// ID Generation
// =============================================================================

/**
 * Generates a simple unique ID with an optional prefix.
 */
export function generateId(prefix?: string): string {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  return prefix ? `${prefix}-${id}` : id;
}
