import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { FrequencyUnitConverter } from './frequency-unit-converter';
import { FREQUENCY_UNIT, type FrequencyUnit } from '../constants/frequency-unit';

// Factors from NIST SP 811, Chapter 4 (SI prefixes) and Chapter 5 (1 min = 60 s); 1 revolution = 360 degrees
const FACTORS: Record<FrequencyUnit, Rational> = {
  millihertz: new Rational(1, 1000),
  hertz: new Rational(1, 1),
  kilohertz: new Rational(1000, 1),
  megahertz: new Rational(1_000_000, 1),
  gigahertz: new Rational(1_000_000_000, 1),
  terahertz: new Rational(1_000_000_000_000, 1),
  rpm: new Rational(1, 60),
  degree_per_second: new Rational(1, 360),
};

describe('FrequencyUnitConverter', () => {
  it.each(Object.entries(FACTORS) as [FrequencyUnit, Rational][])(
    'should convert 1 %s using its official factor',
    (unit, factor) => {
      const result = FrequencyUnitConverter.from(1, unit)
        .to(FREQUENCY_UNIT.HERTZ)
        .convertToRational();

      expect(result).toEqual(factor);
    },
  );

  it.each([
    {
      from: {
        unit: FREQUENCY_UNIT.KILOHERTZ,
        quantity: 1000,
      },
      to: {
        unit: FREQUENCY_UNIT.MEGAHERTZ,
        quantity: 1,
      },
    },
    {
      from: {
        unit: FREQUENCY_UNIT.DEGREE_PER_SECOND,
        quantity: 90,
      },
      to: {
        unit: FREQUENCY_UNIT.RPM,
        quantity: 15,
      },
    },
  ])('should convert "$from.quantity" $from.unit to "$to.quantity" $to.unit', ({ from, to }) => {
    const result = FrequencyUnitConverter.from(from.quantity, from.unit).to(to.unit).convert();

    expect(result).toBe(to.quantity);
  });

  it('should return the original value when converting there and back', () => {
    const value = 12.5;
    const originalUnit = FREQUENCY_UNIT.HERTZ;
    const converted = FrequencyUnitConverter.from(value, originalUnit)
      .to(FREQUENCY_UNIT.KILOHERTZ)
      .convert();
    const convertedBack = FrequencyUnitConverter.from(converted, FREQUENCY_UNIT.KILOHERTZ)
      .to(originalUnit)
      .convert();

    expect(convertedBack).toBe(value);
  });

  describe('from', () => {
    it('should throw for invalid unit', () => {
      expect(() => FrequencyUnitConverter.from(1, 'INVALID' as any)).toThrow();
    });
  });

  describe('to', () => {
    it('should throw for invalid unit', () => {
      expect(() =>
        FrequencyUnitConverter.from(1, FREQUENCY_UNIT.HERTZ).to('INVALID' as any),
      ).toThrow();
    });
  });

  describe('edge cases', () => {
    it('should return 0 when converting 0 of any unit', () => {
      const result = FrequencyUnitConverter.from(0, FREQUENCY_UNIT.HERTZ)
        .to(FREQUENCY_UNIT.KILOHERTZ)
        .convert();

      expect(result).toBe(0);
    });

    it('should return the same value when converting to the same unit', () => {
      const result = FrequencyUnitConverter.from(42, FREQUENCY_UNIT.HERTZ)
        .to(FREQUENCY_UNIT.HERTZ)
        .convert();

      expect(result).toBe(42);
    });
  });
});
