// A spring that never overshoots, solved exactly, so it behaves the same at any frame rate and can be
// sent somewhere else halfway without a jolt. `w` is how eager it is: it settles in about 5 / w seconds.
export class Spring {
  x = 0;
  v = 0;
  to = 0;
  constructor(public w: number) {}

  /** Move on by dt seconds. Returns whether it is still moving. */
  step(dt: number) {
    const d = this.x - this.to, k = this.v + this.w * d, e = Math.exp(-this.w * dt);
    if (Math.abs(d) < 0.0004 && Math.abs(this.v) < 0.004) { this.x = this.to; this.v = 0; return false; }
    this.x = this.to + (d + k * dt) * e;
    this.v = (this.v - this.w * k * dt) * e;
    return true;
  }
}
