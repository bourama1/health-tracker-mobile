import * as React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Text, View } from '../Themed';

jest.mock('../useColorScheme', () => ({
  useColorScheme: jest.fn(() => 'light'),
}));

it('renders themed Text inside a themed View', () => {
  render(
    <View>
      <Text>Test</Text>
    </View>
  );
  expect(screen.getByText('Test')).toBeTruthy();
});
