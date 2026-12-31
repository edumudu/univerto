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

  it('should reduce the fraction', () => {
    expect(converter.from(500, 'meter').to('kilometer').convertToFraction()).toEqual({
      numerator: 1,
      denominator: 2,
    });
  });

  it('should reduce the fraction when the product is not a safe integer', () => {
    const volumes = createPreciseConverter({
      small: new Rational(1, 1e9),
      large: new Rational(1e9, 1),
    });

    expect(volumes.from(1000, 'small').to('large').convertToFraction()).toEqual({
      numerator: 1,
      denominator: 1e15,
    });
  });

  describe('convert', () => {
    const lengths = createPreciseConverter({
      inch: new Rational(254, 10_000),
      centimeter: new Rational(1, 100),
      meter: new Rational(1, 1),
      mile: new Rational(1_609_344, 1000),
    });

    it('should convert a quantity from one unit to another', () => {
      expect(lengths.from(10_000, 'inch').to('meter').convert()).toBe(254);
      expect(lengths.from(0.5, 'meter').to('centimeter').convert()).toBe(50);
    });

    it('should stay exact when the products are not safe integers', () => {
      const volumes = createPreciseConverter({
        cubicInch: new Rational(16_387_064, 1e12),
        cubicFoot: new Rational(28_316_846_592, 1e12),
      });

      expect(lengths.from(1_000_000_000_125, 'mile').to('meter').convert()).toBe(
        1_609_344_000_201_168,
      );
      expect(volumes.from(1_728_000_003, 'cubicFoot').to('cubicInch').convert()).toBe(
        2_985_984_005_184,
      );
      expect(volumes.from(2_985_984_005_184, 'cubicInch').to('cubicFoot').convert()).toBe(
        1_728_000_003,
      );
    });

    it('should stay exact when a decimal quantity gives an integer', () => {
      const volumes = createPreciseConverter({
        cubicInch: new Rational(16_387_064, 1e12),
        cubicFoot: new Rational(28_316_846_592, 1e12),
      });

      expect(volumes.from(2.5, 'cubicFoot').to('cubicInch').convert()).toBe(4320);
    });

    it.each([0, NaN, Infinity, -Infinity])('should keep %d', (quantity) => {
      expect(lengths.from(quantity, 'inch').to('inch').convert()).toBe(quantity);
    });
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
