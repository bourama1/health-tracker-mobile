import React from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import MockAdapter from 'axios-mock-adapter';
import { PaperProvider } from 'react-native-paper';
import api from '@/src/services/api';
import MentalHealthScreen from '../mental-health';

const mock = new MockAdapter(api);

jest.mock('react-native-chart-kit', () => ({ LineChart: 'LineChart' }));

it('saving keeps what is already stored for the day', async () => {
  mock.onGet('/mental-health').reply(200, []);
  mock.onGet('/mental-health/journal').reply(200, []);
  mock.onGet(/\/mental-health\/checkin\//).reply(200, {
    mental: { mood: 1, notes: 'my notes' },
    journal: { prompt1: 'long journal', prompt4: 'from the web' },
  });
  mock.onPost('/mental-health/checkin').reply(200, {});

  render(
    <PaperProvider>
      <MentalHealthScreen />
    </PaperProvider>
  );
  await screen.findByDisplayValue('long journal');
  fireEvent.press(screen.getByText('Save Check-In'));

  await waitFor(() => expect(mock.history.post).toHaveLength(1));
  expect(JSON.parse(mock.history.post[0].data)).toMatchObject({
    mood: 1,
    notes: 'my notes',
    prompt1: 'long journal',
    prompt4: 'from the web',
  });
});
