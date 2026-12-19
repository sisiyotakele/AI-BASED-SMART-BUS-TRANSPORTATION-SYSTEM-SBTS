// src/features/driver/constants/colors.ts

export const COLORS = {
  primary: '#0AA8E8',
  primaryHover: '#0e9ed4',
  secondary: '#0A2259',
  secondaryHover: '#1f3a7a',
  success: '#22c55e',
  danger: '#ef4444',
  warning: '#f59e0b',
} as const;

export const STATUS_COLORS = {
  reported: '#0AA8E8',
  inProgress: '#0A2259',
  resolved: '#22c55e',
  pending: '#0AA8E8',
  completed: '#22c55e',
  rejected: '#ef4444',
} as const;