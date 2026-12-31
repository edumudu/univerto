import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { scaleUnit } from '.';

describe('scaleUnit', () => {
  it('should reduce a factor that is not in lowest terms', () => {
    expect(scaleUnit(Rational.fromNumber(1), 254, 10).toFraction()).toEqual({
      numerator: 127,
      denominator: 5,
    });
  });
});
