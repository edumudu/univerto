import { describe, expect, it } from 'vite-plus/test';
import { Rational } from '~/features/core/utils/rational';
import { VoltageUnitConverter } from './voltage-unit-converter';
import { VOLTAGE_UNIT, type VoltageUnit } from '../constants/voltage-unit';

// Factors from the SI prefixes, SI Brochure (9th edition), Table 7
const FACTORS: Record<VoltageUnit, Rational> = {
  [VOLTAGE_UNIT.MICROVOLT]: new Rational(1, 1_000_000),
  [VOLTAGE_UNIT.MILLIVOLT]: new Rational(1, 1000),
  [VOLTAGE_UNIT.VOLT]: new Rational(1, 1),
  [VOLTAGE_UNIT.KILOVOLT]: new Rational(1000, 1),
  [VOLTAGE_UNIT.MEGAVOLT]: new Rational(1_000_000, 1),
};

describe('VoltageUnitConverter', () => {
  it.each(Object.entries(FACTORS) as [VoltageUnit, Rational][])(
    'should convert 1 %s using its official factor',
    (unit, factor) => {
      const result = VoltageUnitConverter.from(1, unit).to(VOLTAGE_UNIT.VOLT).convertToRational();

      expect(result).toEqual(factor);
    },
  );

  it.each([
    {
      from: {
        unit: VOLTAGE_UNIT.KILOVOLT,
        quantity: 1,
      },
      to: {
        unit: VOLTAGE_UNIT.MILLIVOLT,
        quantity: 1000000,
      },
    },
    {
      from: {
        unit: VOLTAGE_UNIT.MEGAVOLT,
        quantity: 10,
      },
      to: {
        unit: VOLTAGE_UNIT.KILOVOLT,
        quantity: 10000,
      },
    },
  ])('should convert "$from.quantity" $from.unit to "$to.quantity" $to.unit', ({ from, to }) => {
    const result = VoltageUnitConverter.from(from.quantity, from.unit).to(to.unit).convert();

    expect(result).toBe(to.quantity);
  });

  it('should return the original value when converting there and back', () => {
    const value = 12.5;
    const originalUnit = VOLTAGE_UNIT.VOLT;
    const converted = VoltageUnitConverter.from(value, originalUnit)
      .to(VOLTAGE_UNIT.MILLIVOLT)
      .convert();
    const convertedBack = VoltageUnitConverter.from(converted, VOLTAGE_UNIT.MILLIVOLT)
      .to(originalUnit)
      .convert();

    expect(convertedBack).toBe(value);
  });

  describe('from', () => {
    it('should throw for invalid unit', () => {
      expect(() => VoltageUnitConverter.from(1, 'INVALID' as any)).toThrow();
    });
  });

  describe('to', () => {
    it('should throw for invalid unit', () => {
      expect(() => VoltageUnitConverter.from(1, VOLTAGE_UNIT.VOLT).to('INVALID' as any)).toThrow();
    });
  });

  describe('edge cases', () => {
    it('should return 0 when converting 0 of any unit', () => {
      const result = VoltageUnitConverter.from(0, VOLTAGE_UNIT.VOLT)
        .to(VOLTAGE_UNIT.MILLIVOLT)
        .convert();

      expect(result).toBe(0);
    });

    it('should handle negative values (indicating polarity)', () => {
      const result = VoltageUnitConverter.from(-5, VOLTAGE_UNIT.VOLT)
        .to(VOLTAGE_UNIT.MILLIVOLT)
        .convert();

      expect(result).toBe(-5000);
    });

    it('should return the same value when converting to the same unit', () => {
      const result = VoltageUnitConverter.from(42, VOLTAGE_UNIT.VOLT)
        .to(VOLTAGE_UNIT.VOLT)
        .convert();

      expect(result).toBe(42);
    });
  });
});
