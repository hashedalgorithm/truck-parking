import { describe, expect, it } from 'vitest';
import { canTransition, getAllowedTransitions } from './transitions';

describe('transitions', () => {
  it('lists allowed targets per status', () => {
    expect(getAllowedTransitions('pending')).toEqual(['approved', 'rejected']);
    expect(getAllowedTransitions('approved')).toEqual(['checked_in']);
    expect(getAllowedTransitions('checked_in')).toEqual(['checked_out']);
  });

  it('treats rejected and checked_out as final', () => {
    expect(getAllowedTransitions('rejected')).toEqual([]);
    expect(getAllowedTransitions('checked_out')).toEqual([]);
  });

  it('canTransition matches the table', () => {
    expect(canTransition('pending', 'approved')).toBe(true);
    expect(canTransition('pending', 'checked_in')).toBe(false);
    expect(canTransition('pending', 'pending')).toBe(false);
  });
});
