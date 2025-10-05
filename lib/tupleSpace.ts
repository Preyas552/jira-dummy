/**
 * Implementation of the Linda tuple space model for distributed coordination.
 * Supports out(), inp(), and rd() operations with pattern matching.
 */

type TupleData = any[];

export class TupleSpace {
  private tuples: TupleData[] = [];

  /**
   * Insert a tuple into the space.
   */
  out(tupleData: TupleData): void {
    this.tuples.push([...tupleData]);
  }

  /**
   * Remove and return a tuple matching the template.
   *
   * @param template - Pattern to match against tuples (null acts as wildcard)
   * @returns Matching tuple or null if no match found
   */
  inp(template: TupleData): TupleData | null {
    for (let i = 0; i < this.tuples.length; i++) {
      if (this.matches(this.tuples[i], template)) {
        const matchedTuple = this.tuples[i];
        this.tuples.splice(i, 1);
        return matchedTuple;
      }
    }
    return null;
  }

  /**
   * Read (but don't remove) a tuple matching the template.
   *
   * @param template - Pattern to match against tuples (null acts as wildcard)
   * @returns Matching tuple or null if no match found
   */
  rd(template: TupleData): TupleData | null {
    for (const tupleData of this.tuples) {
      if (this.matches(tupleData, template)) {
        return [...tupleData];
      }
    }
    return null;
  }

  /**
   * Check if a tuple matches a template pattern.
   * null in template acts as wildcard.
   */
  private matches(tupleData: TupleData, template: TupleData): boolean {
    if (tupleData.length !== template.length) {
      return false;
    }

    for (let i = 0; i < tupleData.length; i++) {
      if (template[i] !== null && tupleData[i] !== template[i]) {
        return false;
      }
    }

    return true;
  }

  /**
   * Get a copy of all tuples in the space (for debugging/display).
   */
  getAllTuples(): TupleData[] {
    return this.tuples.map(tuple => [...tuple]);
  }

  /**
   * Get the number of tuples in the space.
   */
  count(): number {
    return this.tuples.length;
  }
}
