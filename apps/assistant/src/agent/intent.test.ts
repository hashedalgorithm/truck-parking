import { describe, expect, it } from 'vitest';
import { requestedStatuses } from './intent';

const of = (q: string) => [...requestedStatuses(q)];

describe('requestedStatuses', () => {
  it.each([
    ['Approve Anna Schmidt', ['approved']],
    ['please reject the request for B-TR 1234', ['rejected']],
    ['Check in Anna Schmidt', ['checked_in']],
    ['check out Marco', ['checked_out']],
    ['Mark Anna as approved', ['approved']],
  ])('%s', (question, expected) => {
    expect(of(question)).toEqual(expected);
  });

  it.each([
    "Don't approve Anna Schmidt",
    'Don’t approve Anna Schmidt',
    'We cannot reject B-TR 1234',
    'never check in Anna',
    'Show me all approved tankers',
    'Which requests are pending?',
  ])('asks for nothing: %s', (question) => {
    expect(of(question)).toEqual([]);
  });
});
