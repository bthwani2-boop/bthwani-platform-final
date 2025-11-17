import { BloodType, RhFactor, canDonateTo } from './esf.types';

describe('canDonateTo', () => {
  describe('Universal Donor (O-)', () => {
    const donorAbo = BloodType.O;
    const donorRh = RhFactor.NEGATIVE;

    it.each([
      [BloodType.O, RhFactor.NEGATIVE, true, 'O-'],
      [BloodType.O, RhFactor.POSITIVE, true, 'O+'],
      [BloodType.A, RhFactor.NEGATIVE, true, 'A-'],
      [BloodType.A, RhFactor.POSITIVE, true, 'A+'],
      [BloodType.B, RhFactor.NEGATIVE, true, 'B-'],
      [BloodType.B, RhFactor.POSITIVE, true, 'B+'],
      [BloodType.AB, RhFactor.NEGATIVE, true, 'AB-'],
      [BloodType.AB, RhFactor.POSITIVE, true, 'AB+'],
    ])('should allow O- to donate to %s', (requesterAbo, requesterRh, expected, typeName) => {
      expect(canDonateTo(donorAbo, donorRh, requesterAbo, requesterRh)).toBe(expected);
    });
  });

  describe('Universal Recipient (AB+)', () => {
    const requesterAbo = BloodType.AB;
    const requesterRh = RhFactor.POSITIVE;

    it.each([
      [BloodType.O, RhFactor.NEGATIVE, true, 'O-'],
      [BloodType.O, RhFactor.POSITIVE, true, 'O+'],
      [BloodType.A, RhFactor.NEGATIVE, true, 'A-'],
      [BloodType.A, RhFactor.POSITIVE, true, 'A+'],
      [BloodType.B, RhFactor.NEGATIVE, true, 'B-'],
      [BloodType.B, RhFactor.POSITIVE, true, 'B+'],
      [BloodType.AB, RhFactor.NEGATIVE, true, 'AB-'],
      [BloodType.AB, RhFactor.POSITIVE, true, 'AB+'],
    ])('should allow %s to donate to AB+', (donorAbo, donorRh, expected, typeName) => {
      expect(canDonateTo(donorAbo, donorRh, requesterAbo, requesterRh)).toBe(expected);
    });
  });

  describe('O+ Compatibility', () => {
    const donorAbo = BloodType.O;
    const donorRh = RhFactor.POSITIVE;

    it('should allow O+ to donate to O+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.POSITIVE)).toBe(true);
    });

    it('should allow O+ to donate to A+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.POSITIVE)).toBe(true);
    });

    it('should allow O+ to donate to B+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.POSITIVE)).toBe(true);
    });

    it('should allow O+ to donate to AB+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.POSITIVE)).toBe(true);
    });

    it('should NOT allow O+ to donate to O-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow O+ to donate to A-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow O+ to donate to B-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow O+ to donate to AB-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.NEGATIVE)).toBe(false);
    });
  });

  describe('A- Compatibility', () => {
    const donorAbo = BloodType.A;
    const donorRh = RhFactor.NEGATIVE;

    it('should allow A- to donate to A-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.NEGATIVE)).toBe(true);
    });

    it('should allow A- to donate to A+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.POSITIVE)).toBe(true);
    });

    it('should allow A- to donate to AB-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.NEGATIVE)).toBe(true);
    });

    it('should allow A- to donate to AB+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.POSITIVE)).toBe(true);
    });

    it('should NOT allow A- to donate to O-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow A- to donate to O+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.POSITIVE)).toBe(false);
    });

    it('should NOT allow A- to donate to B-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow A- to donate to B+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.POSITIVE)).toBe(false);
    });
  });

  describe('A+ Compatibility', () => {
    const donorAbo = BloodType.A;
    const donorRh = RhFactor.POSITIVE;

    it('should allow A+ to donate to A+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.POSITIVE)).toBe(true);
    });

    it('should allow A+ to donate to AB+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.POSITIVE)).toBe(true);
    });

    it('should NOT allow A+ to donate to A-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow A+ to donate to AB-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow A+ to donate to O-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow A+ to donate to O+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.POSITIVE)).toBe(false);
    });

    it('should NOT allow A+ to donate to B-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow A+ to donate to B+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.POSITIVE)).toBe(false);
    });
  });

  describe('B- Compatibility', () => {
    const donorAbo = BloodType.B;
    const donorRh = RhFactor.NEGATIVE;

    it('should allow B- to donate to B-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.NEGATIVE)).toBe(true);
    });

    it('should allow B- to donate to B+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.POSITIVE)).toBe(true);
    });

    it('should allow B- to donate to AB-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.NEGATIVE)).toBe(true);
    });

    it('should allow B- to donate to AB+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.POSITIVE)).toBe(true);
    });

    it('should NOT allow B- to donate to O-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow B- to donate to O+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.POSITIVE)).toBe(false);
    });

    it('should NOT allow B- to donate to A-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow B- to donate to A+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.POSITIVE)).toBe(false);
    });
  });

  describe('B+ Compatibility', () => {
    const donorAbo = BloodType.B;
    const donorRh = RhFactor.POSITIVE;

    it('should allow B+ to donate to B+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.POSITIVE)).toBe(true);
    });

    it('should allow B+ to donate to AB+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.POSITIVE)).toBe(true);
    });

    it('should NOT allow B+ to donate to B-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow B+ to donate to AB-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow B+ to donate to O-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow B+ to donate to O+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.POSITIVE)).toBe(false);
    });

    it('should NOT allow B+ to donate to A-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow B+ to donate to A+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.POSITIVE)).toBe(false);
    });
  });

  describe('AB- Compatibility', () => {
    const donorAbo = BloodType.AB;
    const donorRh = RhFactor.NEGATIVE;

    it('should allow AB- to donate to AB-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.NEGATIVE)).toBe(true);
    });

    it('should allow AB- to donate to AB+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.POSITIVE)).toBe(true);
    });

    it('should NOT allow AB- to donate to O-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow AB- to donate to O+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.POSITIVE)).toBe(false);
    });

    it('should NOT allow AB- to donate to A-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow AB- to donate to A+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.POSITIVE)).toBe(false);
    });

    it('should NOT allow AB- to donate to B-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow AB- to donate to B+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.POSITIVE)).toBe(false);
    });
  });

  describe('AB+ Compatibility', () => {
    const donorAbo = BloodType.AB;
    const donorRh = RhFactor.POSITIVE;

    it('should allow AB+ to donate to AB+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.POSITIVE)).toBe(true);
    });

    it('should NOT allow AB+ to donate to AB-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.AB, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow AB+ to donate to O-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow AB+ to donate to O+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.O, RhFactor.POSITIVE)).toBe(false);
    });

    it('should NOT allow AB+ to donate to A-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow AB+ to donate to A+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.A, RhFactor.POSITIVE)).toBe(false);
    });

    it('should NOT allow AB+ to donate to B-', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.NEGATIVE)).toBe(false);
    });

    it('should NOT allow AB+ to donate to B+', () => {
      expect(canDonateTo(donorAbo, donorRh, BloodType.B, RhFactor.POSITIVE)).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('should be symmetric for same types (A+ to A+)', () => {
      expect(canDonateTo(BloodType.A, RhFactor.POSITIVE, BloodType.A, RhFactor.POSITIVE)).toBe(
        true,
      );
    });

    it('should be symmetric for same types (B- to B-)', () => {
      expect(canDonateTo(BloodType.B, RhFactor.NEGATIVE, BloodType.B, RhFactor.NEGATIVE)).toBe(
        true,
      );
    });

    it('should be symmetric for same types (O- to O-)', () => {
      expect(canDonateTo(BloodType.O, RhFactor.NEGATIVE, BloodType.O, RhFactor.NEGATIVE)).toBe(
        true,
      );
    });

    it('should be symmetric for same types (AB+ to AB+)', () => {
      expect(canDonateTo(BloodType.AB, RhFactor.POSITIVE, BloodType.AB, RhFactor.POSITIVE)).toBe(
        true,
      );
    });

    it('should handle Rh factor correctly (negative can donate to positive)', () => {
      // A- can donate to A+
      expect(canDonateTo(BloodType.A, RhFactor.NEGATIVE, BloodType.A, RhFactor.POSITIVE)).toBe(
        true,
      );
    });

    it('should handle Rh factor correctly (positive cannot donate to negative)', () => {
      // A+ cannot donate to A-
      expect(canDonateTo(BloodType.A, RhFactor.POSITIVE, BloodType.A, RhFactor.NEGATIVE)).toBe(
        false,
      );
    });
  });

  describe('Complete Compatibility Matrix', () => {
    // Test all 64 combinations to ensure 100% coverage
    const allTypes = [
      [BloodType.O, RhFactor.NEGATIVE],
      [BloodType.O, RhFactor.POSITIVE],
      [BloodType.A, RhFactor.NEGATIVE],
      [BloodType.A, RhFactor.POSITIVE],
      [BloodType.B, RhFactor.NEGATIVE],
      [BloodType.B, RhFactor.POSITIVE],
      [BloodType.AB, RhFactor.NEGATIVE],
      [BloodType.AB, RhFactor.POSITIVE],
    ] as const;

    // Expected results matrix (8x8)
    const expectedResults: boolean[][] = [
      // O- donor
      [true, true, true, true, true, true, true, true],
      // O+ donor
      [false, true, false, true, false, true, false, true],
      // A- donor
      [false, false, true, true, false, false, true, true],
      // A+ donor
      [false, false, false, true, false, false, false, true],
      // B- donor
      [false, false, false, false, true, true, true, true],
      // B+ donor
      [false, false, false, false, false, true, false, true],
      // AB- donor
      [false, false, false, false, false, false, true, true],
      // AB+ donor
      [false, false, false, false, false, false, false, true],
    ];

    allTypes.forEach((donor, donorIndex) => {
      allTypes.forEach((requester, requesterIndex) => {
        const [donorAbo, donorRh] = donor;
        const [requesterAbo, requesterRh] = requester;
        const expected = expectedResults[donorIndex]?.[requesterIndex] ?? false;

        it(`should ${expected ? 'allow' : 'NOT allow'} ${BloodType[donorAbo]}${donorRh === RhFactor.POSITIVE ? '+' : '-'} to donate to ${BloodType[requesterAbo]}${requesterRh === RhFactor.POSITIVE ? '+' : '-'}`, () => {
          expect(canDonateTo(donorAbo, donorRh, requesterAbo, requesterRh)).toBe(expected);
        });
      });
    });
  });
});

