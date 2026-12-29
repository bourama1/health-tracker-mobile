import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {
  Title,
  FAB,
  TextInput,
  Button,
  Portal,
  Dialog,
  useTheme,
} from 'react-native-paper';
import {
  getMeasurements,
  addMeasurement,
  deleteMeasurement,
} from '@/src/services/api';
import { toDateStr } from '@/src/utils/date';
import { Measurement } from '@/src/services/types';
import AiInsights from '@/components/AiInsights';
import MetricStats from '@/components/MetricStats';
import { MEASUREMENT_METRICS } from '@/src/utils/metrics';

export default function MeasurementsScreen() {
  const theme = useTheme();
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [formData, setFormData] = useState<any>({
    date: toDateStr(new Date()),
    bodyweight: '',
    body_fat: '',
    chest: '',
    waist: '',
    biceps: '',
    vo2_max: '',
  });

  const fetchData = useCallback(async () => {
    try {
      const res = await getMeasurements();
      setMeasurements(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSave = async () => {
    try {
      await addMeasurement(formData);
      setVisible(false);
      fetchData();
    } catch (err) {
      Alert.alert('Error', 'Failed to save measurement');
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteMeasurement(id);
          fetchData();
        },
      },
    ]);
  };

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView>
        <Title style={styles.headerTitle}>Progress Tracker</Title>

        <MetricStats
          rows={measurements}
          metrics={MEASUREMENT_METRICS}
          initial="bodyweight"
          onDelete={handleDelete}
        >
          <AiInsights
            data={measurements.slice(0, 14)}
            contextType="measurements"
          />
        </MetricStats>
        <View style={{ height: 100 }} />
      </ScrollView>

      <FAB style={styles.fab} icon="plus" onPress={() => setVisible(true)} />

      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>Add Entry</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Date"
              value={formData.date}
              onChangeText={(t) => setFormData({ ...formData, date: t })}
              style={styles.input}
            />
            <View style={styles.inputRow}>
              <TextInput
                label="Weight"
                value={formData.bodyweight}
                onChangeText={(t) =>
                  setFormData({ ...formData, bodyweight: t })
                }
                style={[styles.input, { flex: 1, marginRight: 8 }]}
                keyboardType="numeric"
              />
              <TextInput
                label="Body Fat"
                value={formData.body_fat}
                onChangeText={(t) => setFormData({ ...formData, body_fat: t })}
                style={[styles.input, { flex: 1 }]}
                keyboardType="numeric"
              />
            </View>
            <TextInput
              label="VO2 Max"
              value={formData.vo2_max}
              onChangeText={(t) => setFormData({ ...formData, vo2_max: t })}
              style={styles.input}
              keyboardType="numeric"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVisible(false)}>Cancel</Button>
            <Button onPress={handleSave}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    borderRadius: 28,
  },
  input: { marginBottom: 12, backgroundColor: 'transparent' },
  inputRow: { flexDirection: 'row' },
});
