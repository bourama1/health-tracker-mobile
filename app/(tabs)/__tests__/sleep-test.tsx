import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import SleepScreen from '../sleep';
import api from '@/src/services/api';
import MockAdapter from 'axios-mock-adapter';
import { PaperProvider } from 'react-native-paper';

const mock = new MockAdapter(api);

jest.mock('expo-router', () => ({
  useFocusEffect: jest.requireActual('react').useEffect,
}));

jest.mock('react-native-chart-kit', () => ({
  LineChart: 'LineChart',
}));

jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

const wrap = (children: any) => <PaperProvider>{children}</PaperProvider>;

describe('SleepScreen', () => {
  beforeEach(() => {
    mock.reset();
  });

  it('shows the data there is, for sleep and for activity', async () => {
    mock
      .onGet('/sleep')
      .reply(200, [
        { id: 1, date: '2026-12-28', rhr: 47, spo2: 95, temp_dev: null },
      ]);
    mock
      .onGet('/activity')
      .reply(200, [{ id: 1, date: '2026-12-28', steps: 15405, floors: null }]);
    render(wrap(<SleepScreen />));

    expect((await screen.findAllByText('SpO2')).length).toBeGreaterThan(0);
    expect(screen.queryByText('Temp')).toBeNull();

    fireEvent.press(screen.getByText('Activity'));
    expect((await screen.findAllByText('15,405')).length).toBeGreaterThan(0);
    expect(screen.queryByText('Floors')).toBeNull();
  });
});
