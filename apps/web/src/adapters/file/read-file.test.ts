import { fileToBase64 } from './read-file';

describe('fileToBase64', () => {
  it('encodes a file to raw base64', async () => {
    const file = new File(['hello'], 'p.pdf', { type: 'application/pdf' });
    expect(await fileToBase64(file)).toBe('aGVsbG8='); // base64('hello')
  });
});
