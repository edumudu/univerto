import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { CurrentUnitConverter } from './current-unit-converter';
import { CURRENT_UNIT, type CurrentUnit } from '../constants/current-unit';

// Factors from the SI prefixes, SI Brochure (9th edition), Table 7
const FACTORS: Record<CurrentUnit, Rational> = {
  [CURRENT_UNIT.MICROAMPERE]: new Rational(1, 1_000_000),
  [CURRENT_UNIT.MILLIAMPERE]: new Rational(1, 1000),
  [CURRENT_UNIT.AMPERE]: new Rational(1, 1),
  [CURRENT_UNIT.KILOAMPERE]: new Rational(1000, 1),
};

describe('CurrentUnitConverter', () => {
  it.each(Object.entries(FACTORS) as [CurrentUnit, Rational][])(
    'should convert 1 %s using its official factor',
    (unit, factor) => {
      const result = CurrentUnitConverter.from(1, unit).to(CURRENT_UNIT.AMPERE).convertToRational();

      expect(result).toEqual(factor);
    },
  );

  it.each([
    {
      from: {
        unit: CURRENT_UNIT.KILOAMPERE,
        quantity: 1,
      },
      to: {
        unit: CURRENT_UNIT.MILLIAMPERE,
        quantity: 1000000,
      },
    },
    {
      from: {
        unit: CURRENT_UNIT.MILLIAMPERE,
        quantity: 500000,
      },
      to: {
        unit: CURRENT_UNIT.KILOAMPERE,
        quantity: 0.5,
      },
    },
  ])('should convert "$from.quantity" $from.unit to "$to.quantity" $to.unit', ({ from, to }) => {
    const result = CurrentUnitConverter.from(from.quantity, from.unit).to(to.unit).convert();

    expect(result).toBe(to.quantity);
  });

  it('should return the original value when converting there and back', () => {
    const value = 12.5;
    const originalUnit = CURRENT_UNIT.AMPERE;
    const converted = CurrentUnitConverter.from(value, originalUnit)
      .to(CURRENT_UNIT.MILLIAMPERE)
      .convert();
    const convertedBack = CurrentUnitConverter.from(converted, CURRENT_UNIT.MILLIAMPERE)
      .to(originalUnit)
      .convert();

    expect(convertedBack).toBe(value);
  });

  describe('from', () => {
    it('should throw for invalid unit', () => {
      expect(() => CurrentUnitConverter.from(1, 'INVALID' as any)).toThrow();
    });
  });

  describe('to', () => {
    it('should throw for invalid unit', () => {
      expect(() =>
        CurrentUnitConverter.from(1, CURRENT_UNIT.AMPERE).to('INVALID' as any),
      ).toThrow();
    });
  });

  describe('edge cases', () => {
    it('should return 0 when converting 0 of any unit', () => {
      const result = CurrentUnitConverter.from(0, CURRENT_UNIT.AMPERE)
        .to(CURRENT_UNIT.MILLIAMPERE)
        .convert();

      expect(result).toBe(0);
    });

    it('should handle negative values (indicating direction)', () => {
      const result = CurrentUnitConverter.from(-5, CURRENT_UNIT.AMPERE)
        .to(CURRENT_UNIT.MILLIAMPERE)
        .convert();

      expect(result).toBe(-5000);
    });

    it('should return the same value when converting to the same unit', () => {
      const result = CurrentUnitConverter.from(42, CURRENT_UNIT.AMPERE)
        .to(CURRENT_UNIT.AMPERE)
        .convert();

      expect(result).toBe(42);
    });
  });
});
