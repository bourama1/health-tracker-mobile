import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import MetricStats from '../MetricStats';
import { ACTIVITY_METRICS } from '@/src/utils/metrics';

jest.mock('react-native-chart-kit', () => ({ LineChart: 'LineChart' }));

it('shows only metrics with data, and zero is data', () => {
  const onDelete = jest.fn();
  render(
    <PaperProvider>
      <MetricStats
        rows={[
          { id: 2, date: '2026-12-29', steps: 15405, stress: 30, floors: null },
          { id: 1, date: '2026-12-28', steps: null, stress: 0, floors: null },
        ]}
        metrics={ACTIVITY_METRICS}
        initial="steps"
        onDelete={onDelete}
      />
    </PaperProvider>
  );
  expect(screen.getAllByText('15,405').length).toBeGreaterThan(0);
  expect(screen.getAllByText('Stress').length).toBeGreaterThan(0);
  expect(screen.getByText('0')).toBeTruthy();
  expect(screen.queryByText('Floors')).toBeNull();

  fireEvent.press(screen.getByLabelText('Delete 2026-12-28'));
  expect(onDelete).toHaveBeenCalledWith(1);
});
