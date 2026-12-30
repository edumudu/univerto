function reduce(numerator: number, denominator: number) {
  if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator))
    return [numerator, denominator];

  let divisor = numerator;
  let remainder = denominator;

  while (remainder) [divisor, remainder] = [remainder, divisor % remainder];

  divisor = Math.abs(divisor) || 1;

  return [numerator / divisor, denominator / divisor];
}

export class Rational {
  private numerator: number;
  private denominator: number;

  constructor(numerator: number, denominator: number) {
    [this.numerator, this.denominator] = reduce(numerator, denominator);
  }

  static fromNumber(number: number) {
    return new Rational(number, 1);
  }

  toNumber() {
    return this.numerator / this.denominator;
  }

  toFraction() {
    return {
      numerator: this.numerator,
      denominator: this.denominator,
    };
  }

  multiply(other: Rational) {
    const terms = [this.numerator, this.denominator, other.numerator, other.denominator];

    if (!terms.every(Number.isInteger)) {
      return new Rational(this.numerator * other.numerator, this.denominator * other.denominator);
    }

    const [thisNumerator, otherDenominator] = reduce(this.numerator, other.denominator);
    const [otherNumerator, thisDenominator] = reduce(other.numerator, this.denominator);

    return new Rational(thisNumerator * otherNumerator, thisDenominator * otherDenominator);
  }

  divide(other: Rational) {
    return this.multiply(new Rational(other.denominator, other.numerator));
  }

  static pow(base: number, exp: number) {
    if (exp >= 0) {
      return new Rational(Math.pow(base, exp), 1);
    } else {
      return new Rational(1, Math.pow(base, -exp));
    }
  }
}
