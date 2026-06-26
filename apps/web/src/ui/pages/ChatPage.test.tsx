import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildFakeServices } from '../test/fakes';
import { renderRouter } from '../test/render';
import { ChatPage } from './ChatPage';

const routes = [{ path: '/chat', element: <ChatPage /> }];

describe('ChatPage', () => {
  it('asks a question and shows the grounded answer + provenance', async () => {
    const services = buildFakeServices({
      askQuestion: async () => ({
        answer: 'Your net pay reflects PF and TDS.',
        groundedOn: { payrollRecordIds: ['rec-9'], documentIds: [] },
        assumptions: ['old regime'],
      }),
    });
    renderRouter(routes, { services, initialEntries: ['/chat'] });

    await userEvent.type(screen.getByLabelText(/ask a question/i), 'Why is my net salary lower?');
    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(await screen.findByText(/your net pay reflects pf and tds/i)).toBeInTheDocument();
    expect(screen.getByText(/grounded on records: rec-9/i)).toBeInTheDocument();
    expect(screen.getByText('old regime')).toBeInTheDocument();
  });

  it('surfaces an error from the advisor', async () => {
    const services = buildFakeServices({
      askQuestion: async () => {
        throw new Error('advisor unavailable');
      },
    });
    renderRouter(routes, { services, initialEntries: ['/chat'] });

    await userEvent.type(screen.getByLabelText(/ask a question/i), 'hi');
    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('advisor unavailable');
  });
});
