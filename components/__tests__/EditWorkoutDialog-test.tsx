import React from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { Keyboard } from 'react-native';
import MockAdapter from 'axios-mock-adapter';
import { PaperProvider } from 'react-native-paper';
import EditWorkoutDialog from '../EditWorkoutDialog';
import api from '@/src/services/api';

jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

const mock = new MockAdapter(api);

// The fake keyboard of the test setup has no listeners to remove
jest
  .spyOn(Keyboard, 'addListener')
  .mockReturnValue({ remove: () => {} } as any);

it('corrects the exercise and the weight of a workout', async () => {
  mock
    .onGet('/workouts/exercises')
    .reply(200, [{ id: 'dip', name: 'Weighted Dip' }]);
  mock.onPut('/workouts/sessions/7').reply(200, {});
  const onSaved = jest.fn();
  render(
    <PaperProvider>
      <EditWorkoutDialog
        session={{
          id: 7,
          date: '2026-12-20',
          logs: [
            {
              exercise_id: 'bench',
              exercise_name: 'Bench Press',
              set_number: 1,
              weight: 80,
              reps: 8,
            },
          ],
        }}
        onClose={() => {}}
        onSaved={onSaved}
      />
    </PaperProvider>
  );

  fireEvent.changeText(
    await screen.findByLabelText('Bench Press set 1 kg'),
    '82,5'
  );
  fireEvent.press(screen.getByText('Change'));
  fireEvent.changeText(screen.getAllByLabelText('Search exercise')[0], 'dip');
  fireEvent.press(await screen.findByText('Weighted Dip'));
  fireEvent.press(screen.getByText('Save'));

  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(JSON.parse(mock.history.put[0].data)).toMatchObject({
    date: '2026-12-20',
    logs: [{ exercise_id: 'dip', set_number: 1, weight: 82.5, reps: 8 }],
  });
});
