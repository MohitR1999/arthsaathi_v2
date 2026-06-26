import { render, screen } from '@testing-library/react';
import { Markdown } from './Markdown';

describe('Markdown', () => {
  it('renders markdown formatting (bold, headings, lists)', () => {
    render(<Markdown>{'## Title\n\nSome **bold** text\n\n- one\n- two'}</Markdown>);

    expect(screen.getByRole('heading', { name: 'Title' })).toBeInTheDocument();
    expect(screen.getByText('bold').tagName).toBe('STRONG');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('renders plain text as a paragraph', () => {
    render(<Markdown>Your net pay is lower this month.</Markdown>);
    expect(screen.getByText('Your net pay is lower this month.')).toBeInTheDocument();
  });
});
