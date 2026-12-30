import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { TimeUnitConverter } from './time-unit-converter';
import { TIME_UNIT, type TimeUnit } from '../constants/time-unit';

// Factors from NIST SP 811, Appendix B.9; week, month (30 days) and decade are multiples of its day and year
const FACTORS: Record<TimeUnit, Rational> = {
  nanosecond: new Rational(1, 1_000_000),
  microsecond: new Rational(1, 1000),
  millisecond: new Rational(1, 1),
  second: new Rational(1000, 1),
  minute: new Rational(60_000, 1),
  hour: new Rational(3_600_000, 1),
  day: new Rational(86_400_000, 1),
  week: new Rational(604_800_000, 1),
  month: new Rational(2_592_000_000, 1),
  year: new Rational(31_536_000_000, 1),
  decade: new Rational(315_360_000_000, 1),
};

describe('TimeUnitConverter', () => {
  it.each(Object.entries(FACTORS) as [TimeUnit, Rational][])(
    'should convert 1 %s using its official factor',
    (unit, factor) => {
      const result = TimeUnitConverter.from(1, unit).to(TIME_UNIT.MILLISECOND).convertToRational();

      expect(result).toEqual(factor);
    },
  );

  it.each([
    {
      from: {
        unit: TIME_UNIT.SECOND,
        quantity: 1,
      },
      to: {
        unit: TIME_UNIT.HOUR,
        quantity: 0.0002777777777777778,
      },
    },
    {
      from: {
        unit: TIME_UNIT.NANOSECOND,
        quantity: 1,
      },
      to: {
        unit: TIME_UNIT.MICROSECOND,
        quantity: 0.001,
      },
    },
  ])('should convert "$from.quantity" $from.unit to to "$to.quantity" $to.unit', ({ from, to }) => {
    const result = TimeUnitConverter.from(from.quantity, from.unit).to(to.unit).convert();

    expect(result).toBe(to.quantity);
  });

  it('should return the original value when converting there and back', () => {
    const value = 12345;
    const originalUnit = TIME_UNIT.SECOND;
    const converted = TimeUnitConverter.from(value, originalUnit)
      .to(TIME_UNIT.MILLISECOND)
      .convert();
    const convertedBack = TimeUnitConverter.from(converted, TIME_UNIT.MILLISECOND)
      .to(originalUnit)
      .convert();

    expect(convertedBack).toBe(value);
  });

  it('should correctly handle transitional overflow during conversion', () => {
    const result = TimeUnitConverter.from(Number.MAX_SAFE_INTEGER / 10, TIME_UNIT.DECADE)
      .to(TIME_UNIT.YEAR)
      .convert();

    expect(result).toBe(Number.MAX_SAFE_INTEGER);
  });

  describe('from', () => {
    it('should throw for invalid unit', () => {
      expect(() => TimeUnitConverter.from(1, 'INVALID' as any)).toThrow();
    });
  });

  describe('to', () => {
    it('should throw for invalid unit', () => {
      expect(() => TimeUnitConverter.from(1, TIME_UNIT.SECOND).to('INVALID' as any)).toThrow();
    });
  });

  describe('edge cases', () => {
    it('should return 0 when converting 0 of any unit', () => {
      const result = TimeUnitConverter.from(0, TIME_UNIT.HOUR).to(TIME_UNIT.SECOND).convert();

      expect(result).toBe(0);
    });

    it('should handle negative values', () => {
      const result = TimeUnitConverter.from(-2, TIME_UNIT.MINUTE).to(TIME_UNIT.SECOND).convert();

      expect(result).toBe(-120);
    });

    it('should return the same value when converting to the same unit', () => {
      const result = TimeUnitConverter.from(42, TIME_UNIT.DAY).to(TIME_UNIT.DAY).convert();

      expect(result).toBe(42);
    });
  });
});
