import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { VolumeUnitConverter } from './volume-unit-converter';
import { VOLUME_UNIT, type VolumeUnit } from '../constants/volume-unit';

// Factors from NIST SP 811 Appendix B and NIST Handbook 44 Appendix C (US gallon = 231 cubic inches)
const FACTORS: Record<VolumeUnit, Rational> = {
  cubic_millimeter: new Rational(1, 1_000_000_000),
  cubic_centimeter: new Rational(1, 1_000_000),
  cubic_meter: new Rational(1, 1),
  cubic_kilometer: new Rational(1_000_000_000, 1),
  milliliter: new Rational(1, 1_000_000),
  liter: new Rational(1, 1000),
  kiloliter: new Rational(1, 1),
  megaliter: new Rational(1000, 1),
  gigaliter: new Rational(1_000_000, 1),
  cubic_inch: Rational.fromNumber(16_387_064).divide(Rational.fromNumber(1_000_000_000_000)),
  cubic_foot: Rational.fromNumber(28_316_846_592).divide(Rational.fromNumber(1_000_000_000_000)),
  cubic_yard: Rational.fromNumber(764_554_857_984).divide(Rational.fromNumber(1_000_000_000_000)),
  teaspoon: Rational.fromNumber(3_785_411_784).divide(Rational.fromNumber(768_000_000_000_000)),
  tablespoon: Rational.fromNumber(3_785_411_784).divide(Rational.fromNumber(256_000_000_000_000)),
  fluid_ounce: Rational.fromNumber(3_785_411_784).divide(Rational.fromNumber(128_000_000_000_000)),
  cup: Rational.fromNumber(3_785_411_784).divide(Rational.fromNumber(16_000_000_000_000)),
  pint: Rational.fromNumber(3_785_411_784).divide(Rational.fromNumber(8_000_000_000_000)),
  quart: Rational.fromNumber(3_785_411_784).divide(Rational.fromNumber(4_000_000_000_000)),
  gallon: Rational.fromNumber(3_785_411_784).divide(Rational.fromNumber(1_000_000_000_000)),
  imperial_pint: Rational.fromNumber(56_826_125).divide(Rational.fromNumber(100_000_000_000)),
  imperial_gallon: new Rational(454_609, 100_000_000),
};

describe('VolumeUnitConverter', () => {
  it.each(Object.entries(FACTORS) as [VolumeUnit, Rational][])(
    'should convert 1 %s using its official factor',
    (unit, factor) => {
      const result = VolumeUnitConverter.from(1, unit)
        .to(VOLUME_UNIT.CUBIC_METER)
        .convertToRational();

      expect(result).toEqual(factor);
    },
  );

  it('should return the original value when converting there and back', () => {
    const value = 12345;
    const originalUnit = VOLUME_UNIT.CUBIC_MILLIMETER;
    const converted = VolumeUnitConverter.from(value, originalUnit).to(VOLUME_UNIT.LITER).convert();
    const convertedBack = VolumeUnitConverter.from(converted, VOLUME_UNIT.LITER)
      .to(originalUnit)
      .convert();

    expect(convertedBack).toBe(value);
  });

  it('should correctly handle large number conversions', () => {
    const result = VolumeUnitConverter.from(1000000, VOLUME_UNIT.CUBIC_MILLIMETER)
      .to(VOLUME_UNIT.LITER)
      .convert();

    expect(result).toBe(1);
  });

  it('should correctly convert between metric and imperial units', () => {
    const result = VolumeUnitConverter.from(1, VOLUME_UNIT.LITER).to(VOLUME_UNIT.GALLON).convert();

    expect(result * 3.785411784).toBeCloseTo(1, 12);
  });

  it('should correctly convert gallons to liters', () => {
    const result = VolumeUnitConverter.from(1, VOLUME_UNIT.GALLON).to(VOLUME_UNIT.LITER).convert();

    expect(result).toBe(3.785411784);
  });

  describe('from', () => {
    it('should throw for invalid unit', () => {
      expect(() => VolumeUnitConverter.from(1, 'INVALID' as any)).toThrow();
    });
  });

  describe('to', () => {
    it('should throw for invalid unit', () => {
      expect(() =>
        VolumeUnitConverter.from(1, VOLUME_UNIT.CUBIC_MILLIMETER).to('INVALID' as any),
      ).toThrow();
    });
  });

  describe('edge cases', () => {
    it('should return 0 when converting 0 of any unit', () => {
      const result = VolumeUnitConverter.from(0, VOLUME_UNIT.CUBIC_MILLIMETER)
        .to(VOLUME_UNIT.LITER)
        .convert();

      expect(result).toBe(0);
    });

    it('should handle negative values', () => {
      const result = VolumeUnitConverter.from(-2, VOLUME_UNIT.LITER)
        .to(VOLUME_UNIT.MILLILITER)
        .convert();

      expect(result).toBe(-2000);
    });

    it('should return the same value when converting to the same unit', () => {
      const result = VolumeUnitConverter.from(42, VOLUME_UNIT.LITER)
        .to(VOLUME_UNIT.LITER)
        .convert();

      expect(result).toBe(42);
    });
  });
});
