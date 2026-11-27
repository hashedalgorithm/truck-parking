export type ValidationIssue = { path: string; message: string };

export class ValidationError extends Error {
  constructor(
    message: string,
    readonly details?: ValidationIssue[],
  ) {
    super(message);
  }
}

export class NotFoundError extends Error {
  constructor(message = 'Parking request not found') {
    super(message);
  }
}

export class InvalidTransitionError extends Error {}

export class SpotUnavailableError extends Error {
  constructor(spotLabel: string) {
    super(`Spot ${spotLabel} is already reserved for part of this time window`);
  }
}
