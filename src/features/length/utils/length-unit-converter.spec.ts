import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { LengthUnitConverter } from './length-unit-converter';
import { LENGTH_UNIT, type LengthUnit } from '../constants/length-unit';

// Factors from NIST Handbook 44 (2026), Appendix C, and BIPM SI Brochure, Table 8 (nautical mile)
const FACTORS: Record<LengthUnit, Rational> = {
  nanometer: new Rational(1, 1_000_000_000),
  micrometer: new Rational(1, 1_000_000),
  millimeter: new Rational(1, 1000),
  centimeter: new Rational(1, 100),
  meter: new Rational(1, 1),
  kilometer: new Rational(1000, 1),

  inch: Rational.fromNumber(254).divide(Rational.fromNumber(10_000)),
  hand: Rational.fromNumber(1016).divide(Rational.fromNumber(10_000)),
  foot: Rational.fromNumber(3048).divide(Rational.fromNumber(10_000)),
  yard: Rational.fromNumber(9144).divide(Rational.fromNumber(10_000)),
  chain: Rational.fromNumber(201_168).divide(Rational.fromNumber(10_000)),
  furlong: Rational.fromNumber(201_168).divide(Rational.fromNumber(1000)),
  mile: Rational.fromNumber(1_609_344).divide(Rational.fromNumber(1000)),
  league: Rational.fromNumber(4_828_032).divide(Rational.fromNumber(1000)),

  nautical_mile: new Rational(1852, 1),
};

describe('LengthUnitConverter', () => {
  it.each(Object.entries(FACTORS) as [LengthUnit, Rational][])(
    'should convert 1 %s using its official factor',
    (unit, factor) => {
      const result = LengthUnitConverter.from(1, unit).to(LENGTH_UNIT.METER).convertToRational();

      expect(result).toEqual(factor);
    },
  );

  it.each([
    {
      from: {
        unit: LENGTH_UNIT.NANOMETER,
        quantity: 1,
      },
      to: {
        unit: LENGTH_UNIT.MICROMETER,
        quantity: 0.001,
      },
    },
    {
      from: {
        unit: LENGTH_UNIT.MILLIMETER,
        quantity: 1,
      },
      to: {
        unit: LENGTH_UNIT.CENTIMETER,
        quantity: 0.1,
      },
    },
  ])('should convert "$from.quantity" $from.unit to to "$to.quantity" $to.unit', ({ from, to }) => {
    const result = LengthUnitConverter.from(from.quantity, from.unit).to(to.unit).convert();

    expect(result).toBe(to.quantity);
  });

  it('should return the original value when converting there and back', () => {
    const value = 12345;
    const originalUnit = LENGTH_UNIT.NANOMETER;
    const converted = LengthUnitConverter.from(value, originalUnit)
      .to(LENGTH_UNIT.MILLIMETER)
      .convert();
    const convertedBack = LengthUnitConverter.from(converted, LENGTH_UNIT.MILLIMETER)
      .to(originalUnit)
      .convert();

    expect(convertedBack).toBe(value);
  });

  describe('from', () => {
    it('should throw for invalid unit', () => {
      expect(() => LengthUnitConverter.from(1, 'INVALID' as any)).toThrow();
    });
  });

  describe('to', () => {
    it('should throw for invalid unit', () => {
      expect(() =>
        LengthUnitConverter.from(1, LENGTH_UNIT.NANOMETER).to('INVALID' as any),
      ).toThrow();
    });
  });

  describe('edge cases', () => {
    it('should return 0 when converting 0 of any unit', () => {
      const result = LengthUnitConverter.from(0, LENGTH_UNIT.MILE)
        .to(LENGTH_UNIT.KILOMETER)
        .convert();

      expect(result).toBe(0);
    });

    it('should handle negative values', () => {
      const result = LengthUnitConverter.from(-2, LENGTH_UNIT.FOOT).to(LENGTH_UNIT.INCH).convert();

      expect(result).toBe(-24);
    });

    it('should return the same value when converting to the same unit', () => {
      const result = LengthUnitConverter.from(42, LENGTH_UNIT.NANOMETER)
        .to(LENGTH_UNIT.NANOMETER)
        .convert();

      expect(result).toBe(42);
    });
  });
});
