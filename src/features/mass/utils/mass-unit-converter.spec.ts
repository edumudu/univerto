import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { MassUnitConverter } from './mass-unit-converter';
import { MASS_UNIT, type MassUnit } from '../constants/mass-unit';

// Factors from NIST Handbook 44 (2026), Appendix C
const FACTORS: Record<MassUnit, Rational> = {
  microgram: new Rational(1, 1_000_000),
  milligram: new Rational(1, 1000),
  gram: new Rational(1, 1),
  kilogram: new Rational(1000, 1),
  metric_ton: new Rational(1_000_000, 1),
  ounce: Rational.fromNumber(28_349_523_125).divide(Rational.fromNumber(1_000_000_000)),
  pound: new Rational(45_359_237, 100_000),
  stone: Rational.fromNumber(635_029_318).divide(Rational.fromNumber(100_000)),
  short_ton: Rational.fromNumber(90_718_474).divide(Rational.fromNumber(100)),
  long_ton: Rational.fromNumber(10_160_469_088).divide(Rational.fromNumber(10_000)),
};

describe('MassUnitConverter', () => {
  it.each(Object.entries(FACTORS) as [MassUnit, Rational][])(
    'should convert 1 %s using its official factor',
    (unit, factor) => {
      const result = MassUnitConverter.from(1, unit).to(MASS_UNIT.GRAM).convertToRational();

      expect(result).toEqual(factor);
    },
  );

  it.each([
    {
      from: {
        unit: MASS_UNIT.METRIC_TON,
        quantity: 1,
      },
      to: {
        unit: MASS_UNIT.KILOGRAM,
        quantity: 1000,
      },
    },
    {
      from: {
        unit: MASS_UNIT.MICROGRAM,
        quantity: 100,
      },
      to: {
        unit: MASS_UNIT.KILOGRAM,
        quantity: 1e-7,
      },
    },
  ])(
    'should convert "$from.quantity" $from.unit to exactly "$to.quantity" $to.unit',
    ({ from, to }) => {
      const result = MassUnitConverter.from(from.quantity, from.unit).to(to.unit).convert();

      expect(result).toBe(to.quantity);
    },
  );

  it('should return the original value when converting there and back', () => {
    const value = 12345;
    const originalUnit = MASS_UNIT.MICROGRAM;
    const converted = MassUnitConverter.from(value, originalUnit).to(MASS_UNIT.GRAM).convert();
    const convertedBack = MassUnitConverter.from(converted, MASS_UNIT.GRAM)
      .to(originalUnit)
      .convert();

    expect(convertedBack).toBe(value);
  });

  describe('from', () => {
    it('should throw for invalid unit', () => {
      expect(() => MassUnitConverter.from(1, 'INVALID' as any)).toThrow();
    });
  });

  describe('to', () => {
    it('should throw for invalid unit', () => {
      expect(() => MassUnitConverter.from(1, MASS_UNIT.MICROGRAM).to('INVALID' as any)).toThrow();
    });
  });

  describe('edge cases', () => {
    it('should return 0 when converting 0 of any unit', () => {
      const result = MassUnitConverter.from(0, MASS_UNIT.POUND).to(MASS_UNIT.KILOGRAM).convert();

      expect(result).toBe(0);
    });

    it('should handle negative values', () => {
      const result = MassUnitConverter.from(-2, MASS_UNIT.POUND).to(MASS_UNIT.OUNCE).convert();

      expect(result).toBe(-32);
    });

    it('should return the same value when converting to the same unit', () => {
      const result = MassUnitConverter.from(42, MASS_UNIT.MICROGRAM)
        .to(MASS_UNIT.MICROGRAM)
        .convert();

      expect(result).toBe(42);
    });
  });
});
