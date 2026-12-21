export type DomainErrorCode = 'NOT_FOUND' | 'ALREADY_SIGNED_UP' | 'EVENT_STARTED';

/** An expected failure. Its message is written for the attendee and safe to show. */
export class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class EventNotFound extends DomainError {
  constructor() {
    super('NOT_FOUND', 'This event does not exist.');
  }
}

export class RegistrationNotFound extends DomainError {
  constructor() {
    super('NOT_FOUND', 'This cancel link is not valid.');
  }
}

export class AlreadySignedUp extends DomainError {
  constructor() {
    super('ALREADY_SIGNED_UP', 'This email is already signed up for this event.');
  }
}

export class EventStarted extends DomainError {
  constructor() {
    super('EVENT_STARTED', 'This event has already started, so changes are closed.');
  }
}
