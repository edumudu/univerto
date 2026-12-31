import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { AreaUnitConverter } from './area-unit-converter';
import { AREA_UNIT, type AreaUnit } from '../constants/area-unit';

// Factors from NIST Handbook 44, Appendix C
const FACTORS: Record<AreaUnit, Rational> = {
  [AREA_UNIT.SQUARE_MILLIMETER]: new Rational(1, 1_000_000),
  [AREA_UNIT.SQUARE_CENTIMETER]: new Rational(1, 10_000),
  [AREA_UNIT.SQUARE_METER]: new Rational(1, 1),
  [AREA_UNIT.HECTARE]: new Rational(10_000, 1),
  [AREA_UNIT.SQUARE_KILOMETER]: new Rational(1_000_000, 1),
  [AREA_UNIT.SQUARE_INCH]: Rational.fromNumber(64_516).divide(Rational.fromNumber(100_000_000)),
  [AREA_UNIT.SQUARE_FOOT]: Rational.fromNumber(9_290_304).divide(Rational.fromNumber(100_000_000)),
  [AREA_UNIT.SQUARE_YARD]: Rational.fromNumber(83_612_736).divide(Rational.fromNumber(100_000_000)),
  [AREA_UNIT.ACRE]: Rational.fromNumber(40_468_564_224).divide(Rational.fromNumber(10_000_000)),
  [AREA_UNIT.SQUARE_MILE]: Rational.fromNumber(2_589_988_110_336).divide(
    Rational.fromNumber(1_000_000),
  ),
};

describe('AreaUnitConverter', () => {
  it.each(Object.entries(FACTORS) as [AreaUnit, Rational][])(
    'should convert 1 %s using its official factor',
    (unit, factor) => {
      const result = AreaUnitConverter.from(1, unit).to(AREA_UNIT.SQUARE_METER).convertToRational();

      expect(result).toEqual(factor);
    },
  );

  it.each([
    {
      from: {
        unit: AREA_UNIT.ACRE,
        quantity: 5,
      },
      to: {
        unit: AREA_UNIT.SQUARE_FOOT,
        quantity: 217_800,
      },
    },
    {
      from: {
        unit: AREA_UNIT.SQUARE_MILE,
        quantity: 1,
      },
      to: {
        unit: AREA_UNIT.SQUARE_FOOT,
        quantity: 27_878_400,
      },
    },
  ])(
    'should convert "$from.quantity" $from.unit to exactly "$to.quantity" $to.unit',
    ({ from, to }) => {
      const result = AreaUnitConverter.from(from.quantity, from.unit).to(to.unit).convert();

      expect(result).toBe(to.quantity);
    },
  );

  it.each([
    {
      from: {
        unit: AREA_UNIT.ACRE,
        quantity: 5,
      },
      to: {
        unit: AREA_UNIT.SQUARE_FOOT,
        quantity: 217_800,
      },
    },
    {
      from: {
        unit: AREA_UNIT.SQUARE_MILE,
        quantity: 1,
      },
      to: {
        unit: AREA_UNIT.SQUARE_FOOT,
        quantity: 27_878_400,
      },
    },
  ])(
    'should convert "$from.quantity" $from.unit to exactly "$to.quantity" $to.unit',
    ({ from, to }) => {
      const result = AreaUnitConverter.from(from.quantity, from.unit).to(to.unit).convert();

      expect(result).toBe(to.quantity);
    },
  );

  it('should return the original value when converting there and back', () => {
    const value = 12345;
    const originalUnit = AREA_UNIT.SQUARE_MILLIMETER;
    const converted = AreaUnitConverter.from(value, originalUnit)
      .to(AREA_UNIT.SQUARE_METER)
      .convert();
    const convertedBack = AreaUnitConverter.from(converted, AREA_UNIT.SQUARE_METER)
      .to(originalUnit)
      .convert();

    expect(convertedBack).toBe(value);
  });

  describe('from', () => {
    it('should throw for invalid unit', () => {
      expect(() => AreaUnitConverter.from(1, 'INVALID' as any)).toThrow();
    });
  });

  describe('to', () => {
    it('should throw for invalid unit', () => {
      expect(() =>
        AreaUnitConverter.from(1, AREA_UNIT.SQUARE_MILLIMETER).to('INVALID' as any),
      ).toThrow();
    });
  });

  describe('edge cases', () => {
    it('should return 0 when converting 0 of any unit', () => {
      const result = AreaUnitConverter.from(0, AREA_UNIT.SQUARE_MILLIMETER)
        .to(AREA_UNIT.SQUARE_METER)
        .convert();

      expect(result).toBe(0);
    });

    it('should handle negative values', () => {
      const result = AreaUnitConverter.from(-2, AREA_UNIT.SQUARE_METER)
        .to(AREA_UNIT.SQUARE_CENTIMETER)
        .convert();

      expect(result).toBe(-20000);
    });

    it('should return the same value when converting to the same unit', () => {
      const result = AreaUnitConverter.from(42, AREA_UNIT.SQUARE_METER)
        .to(AREA_UNIT.SQUARE_METER)
        .convert();

      expect(result).toBe(42);
    });
  });
});
