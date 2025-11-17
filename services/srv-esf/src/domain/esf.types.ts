/**
 * ESF Domain Types
 *
 * Domain-level types and interfaces for the ESF service.
 */

export enum BloodType {
  A = 'A',
  B = 'B',
  AB = 'AB',
  O = 'O',
}

export enum RhFactor {
  POSITIVE = '+',
  NEGATIVE = '-',
}

export enum RequestStatus {
  PENDING = 'pending',
  MATCHED = 'matched',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  CLOSED = 'closed',
}

export enum MatchStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  EXPIRED = 'expired',
}

export interface Location {
  lat: number;
  lon: number;
  city?: string;
  district?: string;
  address?: string;
}

export interface DonorMatch {
  donorId: string;
  distanceKm?: number;
  matchScore?: number;
}

/**
 * ABO/Rh Compatibility Rules
 * 
 * Determines if a donor can donate to a requester based on blood type compatibility.
 * 
 * Rules:
 * - O- can donate to all
 * - O+ can donate to O+, A+, B+, AB+
 * - A- can donate to A-, A+, AB-, AB+
 * - A+ can donate to A+, AB+
 * - B- can donate to B-, B+, AB-, AB+
 * - B+ can donate to B+, AB+
 * - AB- can donate to AB-, AB+
 * - AB+ can donate to AB+ only
 */
export function canDonateTo(
  donorAbo: BloodType,
  donorRh: RhFactor,
  requesterAbo: BloodType,
  requesterRh: RhFactor,
): boolean {
  // Universal donor: O- can donate to all
  if (donorAbo === BloodType.O && donorRh === RhFactor.NEGATIVE) {
    return true;
  }

  // Universal recipient: AB+ can receive from all
  if (requesterAbo === BloodType.AB && requesterRh === RhFactor.POSITIVE) {
    return true;
  }

  // Rh factor compatibility: negative can donate to positive, but not vice versa
  if (donorRh === RhFactor.POSITIVE && requesterRh === RhFactor.NEGATIVE) {
    return false;
  }

  // ABO compatibility
  switch (donorAbo) {
    case BloodType.O:
      // O+ can donate to O+, A+, B+, AB+
      return (
        requesterAbo === BloodType.O ||
        requesterAbo === BloodType.A ||
        requesterAbo === BloodType.B ||
        requesterAbo === BloodType.AB
      );

    case BloodType.A:
      // A- can donate to A-, A+, AB-, AB+
      // A+ can donate to A+, AB+
      if (donorRh === RhFactor.NEGATIVE) {
        return requesterAbo === BloodType.A || requesterAbo === BloodType.AB;
      } else {
        // A+ can only donate to A+, AB+
        return requesterAbo === BloodType.A || requesterAbo === BloodType.AB;
      }

    case BloodType.B:
      // B- can donate to B-, B+, AB-, AB+
      // B+ can donate to B+, AB+
      if (donorRh === RhFactor.NEGATIVE) {
        return requesterAbo === BloodType.B || requesterAbo === BloodType.AB;
      } else {
        // B+ can only donate to B+, AB+
        return requesterAbo === BloodType.B || requesterAbo === BloodType.AB;
      }

    case BloodType.AB:
      // AB- can donate to AB-, AB+
      // AB+ can donate to AB+ only
      return requesterAbo === BloodType.AB;

    default:
      return false;
  }
}

