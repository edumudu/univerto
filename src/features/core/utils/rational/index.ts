function commonDivisor(a: number, b: number) {
  if (!Number.isInteger(a) || !Number.isInteger(b)) return 1;

  let remainder = 0;

  while (b) {
    remainder = a % b;

    a = b;
    b = remainder;
  }

  return Math.abs(a) || 1;
}

export class Rational {
  declare readonly numerator: number;
  declare readonly denominator: number;

  constructor(numerator: number, denominator: number) {
    this.numerator = numerator;
    this.denominator = denominator;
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
    const left = commonDivisor(this.numerator, other.denominator);
    const right = commonDivisor(other.numerator, this.denominator);

    return new Rational(
      (this.numerator / left) * (other.numerator / right),
      (this.denominator / right) * (other.denominator / left),
    );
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
