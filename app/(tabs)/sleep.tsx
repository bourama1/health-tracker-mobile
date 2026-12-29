import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SegmentedButtons, Text, Title, useTheme } from 'react-native-paper';
import { useFocusEffect } from 'expo-router';
import { getActivity, getSleepRecords } from '@/src/services/api';
import AiInsights from '@/components/AiInsights';
import MetricStats from '@/components/MetricStats';
import {
  ACTIVITY_METRICS,
  SLEEP_METRICS,
  withTotalSleep,
} from '@/src/utils/metrics';

export default function SleepScreen() {
  const theme = useTheme();
  const [view, setView] = useState('sleep');
  const [sleep, setSleep] = useState<any[] | null>(null);
  const [activity, setActivity] = useState<any[] | null>(null);

  // On every visit: the sync that runs when the app opens takes a while
  useFocusEffect(
    useCallback(() => {
      getSleepRecords()
        .then((res) => setSleep(res.data.map(withTotalSleep)))
        .catch((err) => {
          console.error(err);
          setSleep((old) => old || []);
        });
      getActivity()
        .then((res) => setActivity(res.data))
        .catch((err) => {
          console.error(err);
          setActivity((old) => old || []);
        });
    }, [])
  );

  const rows = view === 'sleep' ? sleep : activity;

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView>
        <Title style={styles.headerTitle}>
          {view === 'sleep' ? 'Sleep Analysis' : 'Activity'}
        </Title>
        <SegmentedButtons
          value={view}
          onValueChange={setView}
          buttons={[
            { value: 'sleep', label: 'Sleep' },
            { value: 'activity', label: 'Activity' },
          ]}
          style={{ marginBottom: 16 }}
        />
        {!rows ? (
          <ActivityIndicator style={{ marginTop: 40 }} />
        ) : rows.length === 0 ? (
          <Text>
            No data yet. Connect a source on the Connections page of the web
            app.
          </Text>
        ) : view === 'sleep' ? (
          <MetricStats
            key="sleep"
            rows={rows}
            metrics={SLEEP_METRICS}
            initial="sleep_score"
          >
            <AiInsights data={rows.slice(0, 14)} contextType="sleep" />
          </MetricStats>
        ) : (
          <MetricStats
            key="activity"
            rows={rows}
            metrics={ACTIVITY_METRICS}
            initial="steps"
          />
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});
