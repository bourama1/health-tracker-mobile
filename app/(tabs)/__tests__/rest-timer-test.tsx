import React from 'react';
import { act, render } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { PaperProvider } from 'react-native-paper';
import { RestTimer } from '../workouts';

jest.mock('expo-notifications', () => ({
  // The real enum: a made-up one would hide a wrong name
  SchedulableTriggerInputTypes: jest.requireActual(
    'expo-notifications/build/Notifications.types'
  ).SchedulableTriggerInputTypes,
  setNotificationHandler: jest.fn(),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  scheduleNotificationAsync: jest.fn(async () => 'alert-id'),
  dismissNotificationAsync: jest.fn(async () => {}),
  cancelScheduledNotificationAsync: jest.fn(async () => {}),
}));

const timer = () => (
  <PaperProvider>
    <RestTimer seconds={90} onDone={() => {}} />
  </PaperProvider>
);

it('schedules one alert per rest and cancels it when the timer goes away', async () => {
  // A slow machine must not eat into the 90 seconds
  jest.spyOn(Date, 'now').mockReturnValue(1_767_000_000_000);
  const view = render(timer());
  await act(async () => {});
  for (let i = 0; i < 3; i++) {
    view.rerender(timer());
    await act(async () => {});
  }

  const alerts = jest
    .mocked(Notifications.scheduleNotificationAsync)
    .mock.calls.filter(([n]) => n.content.title === 'Rest Over!');
  expect(alerts).toHaveLength(1);
  expect(alerts[0][0].trigger).toMatchObject({
    type: 'timeInterval',
    seconds: 90,
  });

  view.unmount();
  await act(async () => {});
  expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith(
    'alert-id'
  );
});
