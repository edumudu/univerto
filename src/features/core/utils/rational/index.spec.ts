import { describe, expect, it } from 'vite-plus/test';
import { VOLUME_UNIT, VolumeUnitConverter } from '~/units/volume';

describe('Rational', () => {
  it.each([1, 3, 7, 10, 1000])(
    'should convert %d cubic feet to an exact number of cubic inches',
    (quantity) => {
      const result = VolumeUnitConverter.from(quantity, VOLUME_UNIT.CUBIC_FOOT)
        .to(VOLUME_UNIT.CUBIC_INCH)
        .convert();

      expect(result).toBe(quantity * 1728);
    },
  );

  it.each([1, 3, 7, 10, 1000])(
    'should convert %d cubic yards to an exact number of cubic feet',
    (quantity) => {
      const result = VolumeUnitConverter.from(quantity, VOLUME_UNIT.CUBIC_YARD)
        .to(VOLUME_UNIT.CUBIC_FOOT)
        .convert();

      expect(result).toBe(quantity * 27);
    },
  );

  it.each(Object.values(VOLUME_UNIT))(
    'should keep the quantity when converting %s to itself',
    (unit) => {
      const quantities = [1, 3, 7, 10, 1000];
      const results = quantities.map((quantity) =>
        VolumeUnitConverter.from(quantity, unit).to(unit).convert(),
      );

      expect(results).toEqual(quantities);
    },
  );

  it.each([
    { from: VOLUME_UNIT.CUP, quantity: 123_456, to: VOLUME_UNIT.CUBIC_INCH, expected: 1_782_396 },
    {
      from: VOLUME_UNIT.GALLON,
      quantity: 1000,
      to: VOLUME_UNIT.CUBIC_MILLIMETER,
      expected: 3_785_411_784,
    },
  ])(
    'should convert $quantity $from to exactly $expected $to',
    ({ from, quantity, to, expected }) => {
      expect(VolumeUnitConverter.from(quantity, from).to(to).convert()).toBe(expected);
    },
  );
});
