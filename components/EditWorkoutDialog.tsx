import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  Button,
  Dialog,
  HelperText,
  IconButton,
  List,
  Portal,
  Text,
  TextInput,
} from 'react-native-paper';
import { getExercises, updateWorkout } from '@/src/services/api';
import { WorkoutSession } from '@/src/services/types';
import {
  changeExercise,
  EditGroup,
  toGroups,
  toLogs,
} from '@/src/utils/editWorkout';

const FIELDS = [
  { key: 'weight', label: 'kg' },
  { key: 'reps', label: 'Reps' },
  { key: 'duration_seconds', label: 'Sec' },
  { key: 'rpe', label: 'RPE' },
] as const;

interface Props {
  session: WorkoutSession;
  onClose: () => void;
  onSaved: () => void;
}

export default function EditWorkoutDialog({
  session,
  onClose,
  onSaved,
}: Props) {
  const [date, setDate] = useState(session.date);
  const [name, setName] = useState(session.session_custom_name || '');
  const [notes, setNotes] = useState(session.notes || '');
  const [groups, setGroups] = useState<EditGroup[]>(() =>
    toGroups(session.logs)
  );
  // Index of the exercise to replace, groups.length to add one, null = closed
  const [picking, setPicking] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [found, setFound] = useState<{ id: string; name: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (picking === null || search.trim().length < 2) {
      setFound([]);
      return;
    }
    let current = true;
    const timer = setTimeout(() => {
      getExercises({ search: search.trim() })
        .then((res) => current && setFound(res.data.slice(0, 50)))
        .catch(() => current && setError('Could not load exercises'));
    }, 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [picking, search]);

  const updateGroup = (index: number, change: (g: EditGroup) => EditGroup) =>
    setGroups((all) => all.map((g, i) => (i === index ? change(g) : g)));

  const openPicker = (index: number) => {
    setSearch('');
    setError('');
    setPicking(index);
  };

  const pick = (exercise: { id: string; name: string }) => {
    if (picking === groups.length) {
      setGroups([
        ...groups,
        { exercise_id: exercise.id, name: exercise.name, sets: [{}] },
      ]);
    } else {
      updateGroup(picking!, (g) => changeExercise(g, exercise));
    }
    setPicking(null);
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await updateWorkout(session.id, {
        date: date.trim(),
        name,
        notes,
        logs: toLogs(groups),
      });
      onSaved();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save the workout');
      setSaving(false);
    }
  };

  return (
    <Portal>
      <KeyboardAvoidingView
        behavior="padding"
        style={StyleSheet.absoluteFill}
        pointerEvents="box-none"
      >
        <Dialog
          visible
          dismissable={false}
          onDismiss={onClose}
          style={styles.dialog}
        >
          <Dialog.Title>
            {picking === null ? 'Edit Workout' : 'Choose Exercise'}
          </Dialog.Title>
          <Dialog.ScrollArea>
            <ScrollView keyboardShouldPersistTaps="handled">
              {picking !== null ? (
                <>
                  <TextInput
                    label="Search exercise"
                    accessibilityLabel="Search exercise"
                    dense
                    autoFocus
                    value={search}
                    onChangeText={setSearch}
                  />
                  {found.map((ex) => (
                    <List.Item
                      key={ex.id}
                      title={ex.name}
                      onPress={() => pick(ex)}
                    />
                  ))}
                </>
              ) : (
                <>
                  <TextInput
                    label="Date (YYYY-MM-DD)"
                    dense
                    value={date}
                    onChangeText={setDate}
                    style={styles.field}
                  />
                  <TextInput
                    label="Name"
                    dense
                    value={name}
                    placeholder={session.day_name}
                    onChangeText={setName}
                    style={styles.field}
                  />
                  {groups.map((group, gi) => (
                    <View key={gi} style={styles.group}>
                      <View style={styles.row}>
                        <Text style={styles.exercise}>{group.name}</Text>
                        <Button compact onPress={() => openPicker(gi)}>
                          Change
                        </Button>
                        <IconButton
                          icon="delete-outline"
                          size={18}
                          accessibilityLabel={`Remove ${group.name}`}
                          onPress={() =>
                            setGroups(groups.filter((_, i) => i !== gi))
                          }
                        />
                      </View>
                      {group.sets.map((set, si) => (
                        <View key={si} style={styles.row}>
                          {FIELDS.map(({ key, label }) => (
                            <TextInput
                              key={key}
                              label={label}
                              accessibilityLabel={`${group.name} set ${si + 1} ${label}`}
                              dense
                              keyboardType="numeric"
                              style={styles.number}
                              value={String(set[key] ?? '')}
                              onChangeText={(value) =>
                                updateGroup(gi, (g) => ({
                                  ...g,
                                  sets: g.sets.map((s, i) =>
                                    i === si ? { ...s, [key]: value } : s
                                  ),
                                }))
                              }
                            />
                          ))}
                          <IconButton
                            icon="delete-outline"
                            size={18}
                            accessibilityLabel={`Remove ${group.name} set ${si + 1}`}
                            onPress={() =>
                              updateGroup(gi, (g) => ({
                                ...g,
                                sets: g.sets.filter((_, i) => i !== si),
                              }))
                            }
                          />
                        </View>
                      ))}
                      <Button
                        compact
                        onPress={() =>
                          updateGroup(gi, (g) => ({
                            ...g,
                            sets: [...g.sets, {}],
                          }))
                        }
                      >
                        Add set
                      </Button>
                    </View>
                  ))}
                  <Button
                    mode="outlined"
                    onPress={() => openPicker(groups.length)}
                    style={styles.field}
                  >
                    Add exercise
                  </Button>
                  <TextInput
                    label="Notes"
                    multiline
                    value={notes}
                    onChangeText={setNotes}
                  />
                </>
              )}
            </ScrollView>
          </Dialog.ScrollArea>
          {!!error && <HelperText type="error">{error}</HelperText>}
          <Dialog.Actions>
            {picking !== null ? (
              <Button onPress={() => setPicking(null)}>Back</Button>
            ) : (
              <>
                <Button onPress={onClose}>Cancel</Button>
                <Button onPress={save} disabled={saving || !date.trim()}>
                  Save
                </Button>
              </>
            )}
          </Dialog.Actions>
        </Dialog>
      </KeyboardAvoidingView>
    </Portal>
  );
}

const styles = StyleSheet.create({
  dialog: { maxHeight: '85%' },
  field: { marginVertical: 6 },
  group: { marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  exercise: { flex: 1, fontWeight: 'bold' },
  number: { flex: 1, marginRight: 4, marginBottom: 4 },
});
