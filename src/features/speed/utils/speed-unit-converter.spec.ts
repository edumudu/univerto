import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { SpeedUnitConverter } from './speed-unit-converter';
import { SPEED_UNIT, type SpeedUnit } from '../constants/speed-unit';

// Factors from NIST Handbook 44 (2026), Appendix C, and NIST SP 811, Appendix B.8 (knot)
const FACTORS: Record<SpeedUnit, Rational> = {
  meter_per_second: new Rational(1, 1),
  millimeter_per_hour: new Rational(1, 3_600_000),
  kilometer_per_hour: Rational.fromNumber(1000).divide(Rational.fromNumber(3600)),
  mile_per_hour: Rational.fromNumber(1_609_344).divide(Rational.fromNumber(3_600_000)),
  knot: Rational.fromNumber(1852).divide(Rational.fromNumber(3600)),
  foot_per_second: Rational.fromNumber(3048).divide(Rational.fromNumber(10_000)),
  inch_per_hour: Rational.fromNumber(254).divide(Rational.fromNumber(36_000_000)),
};

describe('SpeedUnitConverter', () => {
  it.each(Object.entries(FACTORS) as [SpeedUnit, Rational][])(
    'should convert 1 %s using its official factor',
    (unit, factor) => {
      const result = SpeedUnitConverter.from(1, unit)
        .to(SPEED_UNIT.METER_PER_SECOND)
        .convertToRational();

      expect(result).toEqual(factor);
    },
  );

  it.each([
    {
      from: {
        unit: SPEED_UNIT.INCH_PER_HOUR,
        quantity: 3600,
      },
      to: {
        unit: SPEED_UNIT.MILLIMETER_PER_HOUR,
        quantity: 91_440,
      },
    },
    {
      from: {
        unit: SPEED_UNIT.KNOT,
        quantity: 1000,
      },
      to: {
        unit: SPEED_UNIT.KILOMETER_PER_HOUR,
        quantity: 1852,
      },
    },
  ])('should convert "$from.quantity" $from.unit to "$to.quantity" $to.unit', ({ from, to }) => {
    const result = SpeedUnitConverter.from(from.quantity, from.unit).to(to.unit).convert();

    expect(result).toBe(to.quantity);
  });

  it('should return the original value when converting there and back', () => {
    const value = 25.5;
    const originalUnit = SPEED_UNIT.METER_PER_SECOND;
    const converted = SpeedUnitConverter.from(value, originalUnit)
      .to(SPEED_UNIT.KILOMETER_PER_HOUR)
      .convert();
    const convertedBack = SpeedUnitConverter.from(converted, SPEED_UNIT.KILOMETER_PER_HOUR)
      .to(originalUnit)
      .convert();

    expect(convertedBack).toBe(value);
  });

  describe('from', () => {
    it('should throw for invalid unit', () => {
      expect(() => SpeedUnitConverter.from(1, 'INVALID' as any)).toThrow();
    });
  });

  describe('to', () => {
    it('should throw for invalid unit', () => {
      expect(() =>
        SpeedUnitConverter.from(1, SPEED_UNIT.METER_PER_SECOND).to('INVALID' as any),
      ).toThrow();
    });
  });

  describe('edge cases', () => {
    it('should return 0 when converting 0 of any unit', () => {
      const result = SpeedUnitConverter.from(0, SPEED_UNIT.METER_PER_SECOND)
        .to(SPEED_UNIT.KILOMETER_PER_HOUR)
        .convert();

      expect(result).toBe(0);
    });

    it('should handle negative values (indicating direction)', () => {
      const result = SpeedUnitConverter.from(-10, SPEED_UNIT.METER_PER_SECOND)
        .to(SPEED_UNIT.KILOMETER_PER_HOUR)
        .convert();

      expect(result).toBe(-36);
    });

    it('should return the same value when converting to the same unit', () => {
      const result = SpeedUnitConverter.from(42, SPEED_UNIT.METER_PER_SECOND)
        .to(SPEED_UNIT.METER_PER_SECOND)
        .convert();

      expect(result).toBe(42);
    });
  });
});
