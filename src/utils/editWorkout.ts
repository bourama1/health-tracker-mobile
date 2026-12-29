import { WorkoutLog } from '@/src/services/types';

// While editing, a number can be the text the user is typing
export type EditSet = Omit<
  Partial<WorkoutLog>,
  'weight' | 'reps' | 'rpe' | 'duration_seconds' | 'notes'
> & {
  weight?: number | string | null;
  reps?: number | string | null;
  rpe?: number | string | null;
  duration_seconds?: number | string | null;
  notes?: string | null;
  tempo?: string | null;
};
export interface EditGroup {
  exercise_id: string;
  name: string;
  sets: EditSet[];
}

const toNumber = (value: unknown) => {
  const n = parseFloat(String(value ?? '').replace(',', '.'));
  return Number.isNaN(n) ? null : n;
};

// Saved sets -> one group per exercise, as the edit window shows them
export const toGroups = (logs: WorkoutLog[]): EditGroup[] => {
  const groups = new Map<string, EditGroup>();
  logs.forEach((log) => {
    if (!groups.has(log.exercise_id)) {
      groups.set(log.exercise_id, {
        exercise_id: log.exercise_id,
        name: log.exercise_name || '',
        sets: [],
      });
    }
    groups.get(log.exercise_id)!.sets.push({ ...log });
  });
  return [...groups.values()];
};

export const changeExercise = (
  group: EditGroup,
  exercise: { id: string; name: string }
): EditGroup => ({
  exercise_id: exercise.id,
  name: exercise.name,
  // The note with the watch's own exercise name is no longer true
  sets: group.sets.map((set) => ({
    ...set,
    notes: set.notes?.startsWith('Garmin: ') ? null : set.notes,
  })),
});

// Groups -> the sets to save. Blank sets are left out, the rest is renumbered.
export const toLogs = (groups: EditGroup[]) => {
  const count: Record<string, number> = {};
  return groups.flatMap(({ exercise_id, sets }) =>
    sets
      .map((set) => ({
        exercise_id,
        weight: toNumber(set.weight),
        reps: toNumber(set.reps),
        rpe: toNumber(set.rpe),
        duration_seconds: toNumber(set.duration_seconds),
        notes: set.notes || null,
        tempo: set.tempo || null,
      }))
      .filter(
        (set) =>
          set.weight !== null ||
          set.reps !== null ||
          set.duration_seconds !== null
      )
      .map((set) => {
        count[exercise_id] = (count[exercise_id] || 0) + 1;
        return { ...set, set_number: count[exercise_id] };
      })
  );
};
