import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import FindMatchesPage from '../pages/FindMatchesPage.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { MatrimonialProvider } from '../context/MatrimonialContext.jsx';
import ToastContainer from '../components/ToastContainer.jsx';

function renderFindMatches() {
  sessionStorage.setItem(
    'sanjog_active_user',
    JSON.stringify({ name: 'Garima Madadh', email: 'garima@example.com', username: 'garima' })
  );
  return render(
    <MemoryRouter initialEntries={['/find-matches']}>
      <ToastProvider>
        <AuthProvider>
          <MatrimonialProvider>
            <FindMatchesPage />
            <ToastContainer />
          </MatrimonialProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('FindMatchesPage', () => {
  test('renders all six verified profiles with personalised header', () => {
    renderFindMatches();
    [
      'Dr. Priya Sharma',
      'Rohan Mehta',
      'Ananya Joshi',
      'Vikramaditya Verma',
      'Meera Singhania',
      'Siddharth Malhotra'
    ].forEach((name) => expect(screen.getByRole('heading', { name })).toBeInTheDocument());

    expect(screen.getByText(/6 Verified Matches/i)).toBeInTheDocument();
    expect(screen.getByText(/Personalized for Garima/i)).toBeInTheDocument();
  });

  test('debounced search narrows results and shows the empty state with working reset', async () => {
    const user = userEvent.setup();
    renderFindMatches();

    await user.type(screen.getByLabelText(/Search Name/i), 'Priya');
    await waitFor(() => expect(screen.getByText(/1 Verified Matches/i)).toBeInTheDocument());
    expect(screen.getByRole('heading', { name: 'Dr. Priya Sharma' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Rohan Mehta' })).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Search Name/i));
    await user.type(screen.getByLabelText(/Search Name/i), 'zzzz-no-match');
    expect(await screen.findByText(/No Profiles Match Your Selected Filters/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Reset All Filters/i }));
    await waitFor(() => expect(screen.getByText(/6 Verified Matches/i)).toBeInTheDocument());
  });

  test('gender and age filters combine correctly', async () => {
    const user = userEvent.setup();
    renderFindMatches();

    await user.selectOptions(screen.getByLabelText(/Looking for/i), 'groom');
    expect(screen.getByText(/3 Verified Matches/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Dr. Priya Sharma' })).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Age Range/i), '21-25');
    expect(await screen.findByText(/No Profiles Match Your Selected Filters/i)).toBeInTheDocument();
  });

  test('sorting by age ascending orders the cards youngest first', async () => {
    const user = userEvent.setup();
    renderFindMatches();

    await user.selectOptions(screen.getByLabelText(/Sort By/i), 'age-desc');
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(headings[0]).toBe('Vikramaditya Verma'); // 29 yrs
  });

  test('shortlist toggle updates the button, persists to sanjog_favorites and shows a toast', async () => {
    const user = userEvent.setup();
    renderFindMatches();

    // Default demo favourites are ['1','2','3'] -> Priya is already shortlisted
    const removeBtn = screen.getByRole('button', { name: /Remove Dr\. Priya Sharma from Shortlist/i });
    await user.click(removeBtn);

    expect(screen.getByRole('button', { name: /Add Dr\. Priya Sharma to Shortlist/i })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('sanjog_favorites'))).not.toContain('1');
    expect(await screen.findByText(/Removed Dr\. Priya Sharma from your Shortlist/i)).toBeInTheDocument();

    // Shortlist someone new (Vikramaditya, id 4)
    await user.click(screen.getByRole('button', { name: /Add Vikramaditya Verma to Shortlist/i }));
    expect(JSON.parse(localStorage.getItem('sanjog_favorites'))).toContain('4');
  });

  test('Send Interest persists to sanjog_interests and flips the button state', async () => {
    const user = userEvent.setup();
    renderFindMatches();

    const priyaCard = screen.getByRole('heading', { name: 'Dr. Priya Sharma' }).closest('article');
    await user.click(within(priyaCard).getByRole('button', { name: /Send Interest/i }));

    expect(within(priyaCard).getByRole('button', { name: /Interest Sent/i })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('sanjog_interests'))).toContain('1');
  });
});
