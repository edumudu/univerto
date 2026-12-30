import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { DataUnitConverter } from './data-unit-converter';
import { DATA_UNIT, type DataUnit } from '../constants/data-unit';

// Factors from NIST, Prefixes for binary multiples (IEC 60027-2), https://physics.nist.gov/cuu/Units/binary.html
const FACTORS: Record<DataUnit, Rational> = {
  [DATA_UNIT.BIT]: new Rational(1, 1),
  [DATA_UNIT.KILOBIT]: new Rational(1000, 1),
  [DATA_UNIT.MEGABIT]: new Rational(1_000_000, 1),
  [DATA_UNIT.GIGABIT]: new Rational(1_000_000_000, 1),
  [DATA_UNIT.BYTE]: new Rational(8, 1),
  [DATA_UNIT.KILOBYTE]: new Rational(8000, 1),
  [DATA_UNIT.KIBIBYTE]: new Rational(8192, 1),
  [DATA_UNIT.MEGABYTE]: new Rational(8_000_000, 1),
  [DATA_UNIT.MEBIBYTE]: new Rational(8_388_608, 1),
  [DATA_UNIT.GIGABYTE]: new Rational(8_000_000_000, 1),
  [DATA_UNIT.GIBIBYTE]: new Rational(8_589_934_592, 1),
  [DATA_UNIT.TERABYTE]: new Rational(8_000_000_000_000, 1),
  [DATA_UNIT.TEBIBYTE]: new Rational(8_796_093_022_208, 1),
  [DATA_UNIT.PETABYTE]: new Rational(8_000_000_000_000_000, 1),
  [DATA_UNIT.PEBIBYTE]: new Rational(9_007_199_254_740_992, 1),
  [DATA_UNIT.EXABYTE]: new Rational(8_000_000_000_000_000_000, 1),
  [DATA_UNIT.EXBIBYTE]: new Rational(9_223_372_036_854_775_808, 1),
};

describe('DataUnitConverter', () => {
  it.each(Object.entries(FACTORS) as [DataUnit, Rational][])(
    'should convert 1 %s using its official factor',
    (unit, factor) => {
      const result = DataUnitConverter.from(1, unit).to(DATA_UNIT.BIT).convertToRational();

      expect(result).toEqual(factor);
    },
  );

  it.each([
    {
      from: {
        unit: DATA_UNIT.MEBIBYTE,
        quantity: 1,
      },
      to: {
        unit: DATA_UNIT.KIBIBYTE,
        quantity: 1_024,
      },
    },
    {
      from: {
        unit: DATA_UNIT.TERABYTE,
        quantity: 1,
      },
      to: {
        unit: DATA_UNIT.GIGABYTE,
        quantity: 1_000,
      },
    },
  ])('should convert "$from.quantity" $from.unit to to "$to.quantity" $to.unit', ({ from, to }) => {
    const result = DataUnitConverter.from(from.quantity, from.unit).to(to.unit).convert();

    expect(result).toBe(to.quantity);
  });

  it('should return the original value when converting there and back', () => {
    const value = 12345;
    const originalUnit = DATA_UNIT.BIT;
    const converted = DataUnitConverter.from(value, originalUnit).to(DATA_UNIT.BYTE).convert();
    const convertedBack = DataUnitConverter.from(converted, DATA_UNIT.BYTE)
      .to(originalUnit)
      .convert();

    expect(convertedBack).toBe(value);
  });

  describe('from', () => {
    it('should throw for invalid unit', () => {
      expect(() => DataUnitConverter.from(1, 'INVALID' as any)).toThrow();
    });
  });

  describe('to', () => {
    it('should throw for invalid unit', () => {
      expect(() => DataUnitConverter.from(1, DATA_UNIT.BIT).to('INVALID' as any)).toThrow();
    });
  });

  describe('edge cases', () => {
    it('should return 0 when converting 0 of any unit', () => {
      const result = DataUnitConverter.from(0, DATA_UNIT.BYTE).to(DATA_UNIT.KILOBYTE).convert();

      expect(result).toBe(0);
    });

    it('should handle negative values', () => {
      const result = DataUnitConverter.from(-2, DATA_UNIT.KILOBYTE).to(DATA_UNIT.BYTE).convert();

      expect(result).toBe(-2_000);
    });

    it('should return the same value when converting to the same unit', () => {
      const result = DataUnitConverter.from(42, DATA_UNIT.BIT).to(DATA_UNIT.BIT).convert();

      expect(result).toBe(42);
    });
  });
});
