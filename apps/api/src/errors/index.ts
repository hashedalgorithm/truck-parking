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
  constructor(id: string) {
    super(`Parking request '${id}' not found`);
  }
}

export class InvalidTransitionError extends Error {}
