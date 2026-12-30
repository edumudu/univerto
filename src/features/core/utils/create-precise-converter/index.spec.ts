import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { createPreciseConverter } from '.';

describe('createPreciseConverter', () => {
  const scale: Record<string, Rational> = {
    meter: Rational.fromNumber(1),
    kilometer: Rational.fromNumber(1000),
  };
  const converter = createPreciseConverter(scale);

  it('should convert between units of the scale', () => {
    expect(converter.from(2, 'kilometer').to('meter').convert()).toBe(2000);
  });

  describe.each(['toString', 'constructor', '__proto__', 'hasOwnProperty'])(
    'inherited name "%s"',
    (unit) => {
      it('should throw as "from" unit', () => {
        expect(() => converter.from(1, unit)).toThrow(`Invalid "from" unit "${unit}"`);
      });

      it('should throw as "to" unit', () => {
        expect(() => converter.from(1, 'meter').to(unit)).toThrow(`Invalid "to" unit "${unit}"`);
      });
    },
  );
});
