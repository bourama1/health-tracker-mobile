import React from 'react';
import { render, screen } from '@testing-library/react-native';
import NutritionScreen from '../nutrition';
import api from '@/src/services/api';
import { toDateStr } from '@/src/utils/date';
import MockAdapter from 'axios-mock-adapter';
import { PaperProvider } from 'react-native-paper';

const mock = new MockAdapter(api);

jest.mock('expo-router', () => ({
  useFocusEffect: jest.requireActual('react').useEffect,
}));

jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: 'MaterialCommunityIcons',
}));

const profile = {
  sex: 'male',
  birth_year: new Date().getFullYear() - 30,
  height_cm: 180,
  activity: 1.55,
  goal_kg_week: 0,
  protein_per_kg: 2,
  fat_share: 60,
};

const show = (nutrition_profile: typeof profile | null) => {
  mock.reset();
  mock.onGet(/\/nutrition\/diary/).reply(200, {
    items: [
      {
        id: 1,
        date: toDateStr(new Date()),
        diary_meal: 'Lunch',
        food_name: 'Rice',
        nutritional_contents: { energy: { value: 1200 }, protein: 80 },
      },
    ],
  });
  mock.onGet('/nutrition/summary').reply(200, []);
  mock.onGet('/measurements').reply(200, [
    { id: 1, date: '2026-12-01', bodyweight: 90 },
    { id: 2, date: '2026-12-20', bodyweight: 80 },
  ]);
  mock.onGet('/user/settings').reply(200, { nutrition_profile });
  render(
    <PaperProvider>
      <NutritionScreen />
    </PaperProvider>
  );
};

describe('NutritionScreen', () => {
  it('compares today with the targets from the last saved weight', async () => {
    show(profile);
    expect(await screen.findByText('1200 / 2759 kcal')).toBeTruthy();
    expect(screen.getByText('80 / 160 g')).toBeTruthy();
  });

  it('shows plain amounts until targets are set', async () => {
    show(null);
    expect(await screen.findByText(/Set your daily targets/)).toBeTruthy();
    expect(screen.getByText('80 g')).toBeTruthy();
  });
});
