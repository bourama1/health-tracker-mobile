import { getGradientColor } from './chartUtils';

export interface Metric {
  value: string;
  label: string;
  short: string;
  unit?: string;
  color?: string;
  better?: 'higher' | 'lower';
  kind?: 'duration' | 'clock';
  target?: number;
  digits?: number;
  signed?: boolean;
}

// Every stat the app knows, in the order it is shown. The screens show only the
// ones the user has data for, wherever that data came from.
// better: which direction is good (colours); left out when neither is.
// kind: 'duration' = minutes shown as h:mm, 'clock' = time of day.
export const SLEEP_METRICS: Metric[] = [
  {
    value: 'bedtime',
    label: 'Bedtime',
    short: 'Bedtime',
    kind: 'clock',
    target: 22 * 60,
    better: 'lower',
  },
  {
    value: 'wake_time',
    label: 'Wake Up',
    short: 'Wake Up',
    kind: 'clock',
    target: 6 * 60,
    better: 'lower',
  },
  {
    value: 'total_sleep_minutes',
    label: 'Total Sleep',
    short: 'Total',
    kind: 'duration',
    color: '#5c6bc0',
    better: 'higher',
  },
  {
    value: 'sleep_score',
    label: 'Score',
    short: 'Score',
    color: '#82ca9d',
    better: 'higher',
  },
  {
    value: 'recovery_index',
    label: 'Recovery',
    short: 'Recovery',
    color: '#26a69a',
    better: 'higher',
  },
  {
    value: 'rhr',
    label: 'RHR (bpm)',
    short: 'RHR',
    unit: ' bpm',
    color: '#ff7300',
    better: 'lower',
  },
  {
    value: 'hrv',
    label: 'HRV (ms)',
    short: 'HRV',
    unit: ' ms',
    color: '#8884d8',
    better: 'higher',
  },
  {
    value: 'deep_sleep_minutes',
    label: 'Deep Sleep (mins)',
    short: 'Deep',
    kind: 'duration',
    color: '#0088fe',
    better: 'higher',
  },
  {
    value: 'rem_sleep_minutes',
    label: 'REM Sleep (mins)',
    short: 'REM',
    kind: 'duration',
    color: '#00c49f',
    better: 'higher',
  },
  {
    value: 'light_minutes',
    label: 'Light Sleep (mins)',
    short: 'Light',
    kind: 'duration',
    color: '#ffbb28',
  },
  {
    value: 'awake_minutes',
    label: 'Awake (mins)',
    short: 'Awake',
    kind: 'duration',
    color: '#ff8042',
    better: 'lower',
  },
  {
    value: 'restorative_sleep_percentage',
    label: 'Restorative %',
    short: 'Rest. %',
    unit: '%',
    color: '#ab47bc',
    better: 'higher',
  },
  {
    value: 'spo2',
    label: 'SpO2 (%)',
    short: 'SpO2',
    unit: '%',
    digits: 0,
    color: '#26c6da',
    better: 'higher',
  },
  {
    value: 'respiration',
    label: 'Breaths/min',
    short: 'Breaths/min',
    color: '#8d6e63',
  },
  {
    value: 'temp_dev',
    label: 'Temp Dev (°C)',
    short: 'Temp',
    unit: '°C',
    signed: true,
    color: '#ff4444',
    better: 'lower',
  },
  {
    value: 'movements',
    label: 'Movements',
    short: 'Movements',
    color: '#ffa726',
    better: 'lower',
  },
  {
    value: 'tosses_and_turns',
    label: 'Toss & Turn',
    short: 'Toss & Turn',
    color: '#ef5350',
    better: 'lower',
  },
];

export const ACTIVITY_METRICS: Metric[] = [
  {
    value: 'steps',
    label: 'Steps',
    short: 'Steps',
    digits: 0,
    color: '#1976d2',
    better: 'higher',
  },
  {
    value: 'movement_index',
    label: 'Movement (% of goal)',
    short: 'Movement',
    unit: '%',
    color: '#26a69a',
    better: 'higher',
  },
  {
    value: 'active_minutes',
    label: 'Active Time (mins)',
    short: 'Active',
    kind: 'duration',
    color: '#00c49f',
    better: 'higher',
  },
  {
    value: 'calories',
    label: 'Calories (kcal)',
    short: 'Calories',
    unit: ' kcal',
    digits: 0,
    color: '#ff8042',
  },
  {
    value: 'floors',
    label: 'Floors',
    short: 'Floors',
    digits: 0,
    color: '#8d6e63',
    better: 'higher',
  },
  {
    value: 'stress',
    label: 'Stress',
    short: 'Stress',
    color: '#ef5350',
    better: 'lower',
  },
  {
    value: 'body_battery_low',
    label: 'Lowest Body Battery',
    short: 'Lowest battery',
    color: '#8884d8',
    better: 'higher',
  },
];

export const MEASUREMENT_METRICS: Metric[] = [
  {
    value: 'bodyweight',
    label: 'Bodyweight (kg)',
    short: 'Weight',
    unit: 'kg',
    color: '#1976d2',
    better: 'lower',
  },
  {
    value: 'body_fat',
    label: 'Body Fat (%)',
    short: 'Body Fat',
    unit: '%',
    color: '#82ca9d',
    better: 'lower',
  },
  {
    value: 'vo2_max',
    label: 'VO2 Max',
    short: 'VO2 Max',
    color: '#ff7300',
    better: 'higher',
  },
  {
    value: 'chest',
    label: 'Chest (cm)',
    short: 'Chest',
    unit: 'cm',
    color: '#8884d8',
    better: 'higher',
  },
  {
    value: 'waist',
    label: 'Waist (cm)',
    short: 'Waist',
    unit: 'cm',
    color: '#ff4444',
    better: 'lower',
  },
  {
    value: 'biceps',
    label: 'Biceps (cm)',
    short: 'Biceps',
    unit: 'cm',
    color: '#0088fe',
    better: 'higher',
  },
  {
    value: 'forearm',
    label: 'Forearm (cm)',
    short: 'Forearm',
    unit: 'cm',
    color: '#00c49f',
    better: 'higher',
  },
  {
    value: 'calf',
    label: 'Calf (cm)',
    short: 'Calf',
    unit: 'cm',
    color: '#ffbb28',
    better: 'higher',
  },
  {
    value: 'thigh',
    label: 'Thigh (cm)',
    short: 'Thigh',
    unit: 'cm',
    color: '#ff8042',
    better: 'higher',
  },
];

export const hasValue = (v: any) => v !== null && v !== undefined && v !== '';

/** The metrics that at least one row has a value for. */
export const metricsWithData = (metrics: Metric[], rows: any[]) =>
  metrics.filter((m) => rows.some((row) => hasValue(row[m.value])));

export const minutesToHm = (minutes: any) => {
  if (!hasValue(minutes)) return '-';
  const total = Math.round(minutes);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

export const formatMetric = (
  metric: Metric,
  value: any,
  { unit = false } = {}
): string => {
  if (!hasValue(value)) return '-';
  if (metric.kind === 'clock') return value;
  if (metric.kind === 'duration') return minutesToHm(value);
  const number = Number(value).toLocaleString('en-US', {
    maximumFractionDigits: metric.digits ?? 2,
  });
  const sign = metric.signed && value > 0 ? '+' : '';
  return `${sign}${number}${unit ? metric.unit || '' : ''}`;
};

/** Adds the total, which no source stores. */
export const withTotalSleep = (row: any) => {
  const parts = [
    row.deep_sleep_minutes,
    row.rem_sleep_minutes,
    row.light_minutes,
  ].filter(hasValue);
  return {
    ...row,
    total_sleep_minutes: parts.length
      ? parts.reduce((sum, minutes) => sum + Number(minutes), 0)
      : null,
  };
};

// For a time of day: how many minutes it is away from the target
const toNumber = (metric: Metric, value: any) => {
  if (!hasValue(value)) return NaN;
  if (metric.kind !== 'clock') return parseFloat(value);
  const [h, m] = value.split(':').map(Number);
  const diff = Math.abs(h * 60 + m - (metric.target || 0));
  return Math.min(diff, 24 * 60 - diff);
};

/** Returns value => colour, from the user's own worst (red) to best (green). */
export const colorScale = (
  metric: Metric,
  rows: any[]
): ((value: any) => string | undefined) => {
  if (!metric.better) return () => undefined;
  const values = rows
    .map((row) => toNumber(metric, row[metric.value]))
    .filter((v) => !isNaN(v));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const [best, worst] = metric.better === 'lower' ? [min, max] : [max, min];
  return (value: any) => getGradientColor(toNumber(metric, value), best, worst);
};
