import { Rational } from '~/features/core/utils/rational';

class UnitTarget {
  private quantity: number;
  private from: Rational;
  private to: Rational;

  constructor(quantity: number, from: Rational, to: Rational) {
    this.quantity = quantity;
    this.from = from;
    this.to = to;
  }

  convertToRational() {
    return Rational.fromNumber(this.quantity).multiply(this.from.divide(this.to));
  }

  convertToFraction() {
    return this.convertToRational().toFraction();
  }

  convert() {
    const { from, to } = this;
    const product = this.quantity * (from.numerator * to.denominator);

    if (Number.isSafeInteger(product)) return product / (from.denominator * to.numerator);

    return this.convertToRational().toNumber();
  }
}

class UnitSource<Unit extends PropertyKey> {
  private units: Record<PropertyKey, Rational>;
  private quantity: number;
  private from: Rational;

  constructor(units: Record<PropertyKey, Rational>, quantity: number, from: Rational) {
    this.units = units;
    this.quantity = quantity;
    this.from = from;
  }

  to(targetUnit: Unit) {
    const to = this.units[targetUnit];

    if (to === undefined) throw new Error(`Invalid "to" unit "${targetUnit.toString()}"`);

    return new UnitTarget(this.quantity, this.from, to);
  }
}

export function createPreciseConverter<S extends Record<string, Rational>, Unit extends keyof S>(
  scale: S,
) {
  const units: Record<PropertyKey, Rational> = Object.assign(Object.create(null), scale);

  function from(fromQuantity: number, fromUnit: Unit) {
    const source = units[fromUnit];

    if (source === undefined) throw new Error(`Invalid "from" unit "${fromUnit.toString()}"`);

    return new UnitSource<Unit>(units, fromQuantity, source);
  }

  return {
    from,
  };
}

export type { UnitSource, UnitTarget };
