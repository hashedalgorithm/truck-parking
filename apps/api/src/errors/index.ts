export type ValidationIssue = { path: string; message: string };

export class ValidationError extends Error {
  constructor(
    message: string,
    readonly details?: ValidationIssue[],
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends Error {
  constructor(message = 'Parking request not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class InvalidTransitionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidTransitionError';
  }
}

export class SpotUnavailableError extends Error {
  constructor(spotLabel: string) {
    super(`Spot ${spotLabel} is already reserved for part of this time window`);
    this.name = 'SpotUnavailableError';
  }
}
