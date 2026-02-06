import { render, screen } from '@testing-library/react';
import App from './App';

test('renders app without crashing', () => {
  render(<App />);
  // Check if the app renders without throwing errors
  expect(screen.getByRole('main')).toBeInTheDocument();
});
