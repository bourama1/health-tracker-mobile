import React, { useMemo, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Chip,
  IconButton,
  Text,
  Title,
  useTheme,
} from 'react-native-paper';
import { LineChart } from 'react-native-chart-kit';
import Sparkline from '@/components/Common/Sparkline';
import { addTrendline } from '@/src/utils/chartUtils';
import {
  Metric,
  colorScale,
  formatMetric,
  hasValue,
  metricsWithData,
} from '@/src/utils/metrics';

const { width } = Dimensions.get('window');
const PAGE = 30;

const shortDate = (date: string) => date.split('-').slice(1).join('/');

const toSeries = (rows: any[], metric: Metric) =>
  [...rows]
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter((row) => hasValue(row[metric.value]))
    .map((row) => ({
      date: row.date as string,
      value: Number(row[metric.value]),
    }));

/** Trend, overview and history of the metrics the user has data for. */
export default function MetricStats({
  rows,
  metrics,
  initial,
  onDelete,
  children,
}: {
  rows: any[];
  metrics: Metric[];
  initial: string;
  onDelete?: (id: number) => void;
  children?: React.ReactNode;
}) {
  const theme = useTheme();
  const [selected, setSelected] = useState(initial);
  const [showAll, setShowAll] = useState(false);

  const available = useMemo(
    () => metricsWithData(metrics, rows),
    [metrics, rows]
  );
  const chartable = available.filter((m) => m.kind !== 'clock');
  const metric = chartable.find((m) => m.value === selected) || chartable[0];
  const chart = useMemo(
    () => (metric ? addTrendline(toSeries(rows, metric)) : []),
    [rows, metric]
  );
  const columns = useMemo(
    () => available.map((m) => ({ metric: m, color: colorScale(m, rows) })),
    [available, rows]
  );
  const history = [...rows].sort((a, b) => b.date.localeCompare(a.date));
  const shown = showAll ? history : history.slice(0, PAGE);
  const labelStep = Math.ceil(chart.length / 6);
  const surface = { backgroundColor: theme.colors.surface };

  return (
    <>
      <Card style={styles.chartCard}>
        <Card.Content>
          {metric && (
            <>
              <Title style={{ fontSize: 16 }}>{metric.label}</Title>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginTop: 8 }}
              >
                {chartable.map((m) => (
                  <Chip
                    key={m.value}
                    selected={m === metric}
                    onPress={() => setSelected(m.value)}
                    style={{ marginRight: 8 }}
                    compact
                  >
                    {m.short}
                  </Chip>
                ))}
              </ScrollView>
            </>
          )}
          {metric && chart.length > 1 ? (
            <LineChart
              data={{
                labels: chart.map((d, i) =>
                  i % labelStep === 0 ? shortDate(d.date) : ''
                ),
                datasets: [
                  {
                    data: chart.map((d) => d.value),
                    color: () => metric.color || theme.colors.primary,
                    strokeWidth: 2,
                  },
                  {
                    data: chart.map((d) => d.trend),
                    color: (opacity = 1) => `rgba(255, 112, 67, ${opacity})`,
                    strokeWidth: 2,
                    withDots: false,
                  },
                ],
              }}
              width={width - 64}
              height={200}
              formatYLabel={(y) => formatMetric(metric, y)}
              withDots={chart.length <= PAGE}
              chartConfig={{
                backgroundGradientFrom: theme.colors.surface,
                backgroundGradientTo: theme.colors.surface,
                color: () => theme.colors.onSurface,
                labelColor: () => theme.colors.onSurfaceVariant,
                decimalPlaces: 1,
              }}
              style={{ marginTop: 16, borderRadius: 12 }}
            />
          ) : (
            <View style={styles.noData}>
              <Text>Not enough data yet</Text>
            </View>
          )}
          {children}
        </Card.Content>
      </Card>

      {chartable.length > 0 && (
        <>
          <Title style={styles.sectionTitle}>Overview</Title>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 16 }}
          >
            {chartable.map((m) => {
              const series = toSeries(rows, m);
              return (
                <Card
                  key={m.value}
                  style={styles.sparkCard}
                  onPress={() => setSelected(m.value)}
                >
                  <Card.Content>
                    <Text style={styles.sparkLabel}>{m.short}</Text>
                    <Text style={styles.sparkValue}>
                      {formatMetric(m, series[series.length - 1].value, {
                        unit: true,
                      })}
                    </Text>
                    {series.length > 1 && (
                      <Sparkline
                        data={series}
                        color={m.color || theme.colors.primary}
                        width={80}
                        height={40}
                      />
                    )}
                  </Card.Content>
                </Card>
              );
            })}
          </ScrollView>
        </>
      )}

      <Title style={styles.sectionTitle}>History</Title>
      {/* The dates stay in view while the other columns scroll sideways */}
      <View style={[styles.table, surface]}>
        <View>
          <Text style={[styles.cell, styles.dateCell, styles.head]}>Date</Text>
          {shown.map((row) => (
            <Text key={row.id} style={[styles.cell, styles.dateCell]}>
              {shortDate(row.date)}
            </Text>
          ))}
        </View>
        <ScrollView horizontal>
          {columns.map(({ metric: m, color }) => (
            <View key={m.value}>
              <Text style={[styles.cell, styles.head]}>{m.short}</Text>
              {shown.map((row) => (
                <Text
                  key={row.id}
                  style={[
                    styles.cell,
                    {
                      color: color(row[m.value]) ?? theme.colors.onSurface,
                      fontWeight: 'bold',
                    },
                  ]}
                >
                  {formatMetric(m, row[m.value])}
                </Text>
              ))}
            </View>
          ))}
          {onDelete && (
            <View>
              <Text style={[styles.cell, styles.deleteCell]}> </Text>
              {shown.map((row) => (
                <View key={row.id} style={styles.deleteCell}>
                  <IconButton
                    icon="delete"
                    size={16}
                    accessibilityLabel={`Delete ${row.date}`}
                    onPress={() => onDelete(row.id)}
                  />
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
      {shown.length < history.length && (
        <Button onPress={() => setShowAll(true)}>
          Show all {history.length} days
        </Button>
      )}
    </>
  );
}

const ROW = 40;
const styles = StyleSheet.create({
  chartCard: { marginBottom: 16, borderRadius: 12, elevation: 2 },
  noData: { height: 180, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  sparkCard: { marginRight: 12, width: 130, borderRadius: 12 },
  sparkLabel: { fontSize: 10, opacity: 0.6 },
  sparkValue: { fontSize: 18, fontWeight: 'bold' },
  table: { flexDirection: 'row', borderRadius: 12, elevation: 1 },
  cell: {
    height: ROW,
    lineHeight: ROW,
    paddingHorizontal: 10,
    textAlign: 'right',
    fontSize: 13,
  },
  dateCell: { textAlign: 'left', fontWeight: 'bold' },
  head: { fontSize: 12, fontWeight: 'normal', opacity: 0.7 },
  deleteCell: { height: ROW, justifyContent: 'center', alignItems: 'center' },
});
