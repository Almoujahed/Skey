export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;
  public readonly details?: Record<string, string[]>;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR',
    details?: Record<string, string[]>
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, string[]>) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

export class CategoryMappingNotFoundError extends AppError {
  constructor(identifier: string, value: string) {
    super(
      `No local category matches ${identifier} '${value}' — sync the category from ERP first or send a valid local identifier`,
      422,
      'CATEGORY_MAPPING_NOT_FOUND'
    );
  }
}

export class PriceChangedError extends AppError {
  constructor(mismatches: Array<{ productId: string; expected: number; current: number }>) {
    super(
      'One or more prices changed since they were quoted — review the current prices and confirm before ordering',
      409,
      'PRICE_CHANGED',
      { mismatches: mismatches.map((m) => `${m.productId}: expected ${m.expected}, current ${m.current}`) }
    );
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource already exists') {
    super(message, 409, 'CONFLICT');
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests') {
    super(message, 429, 'RATE_LIMIT_EXCEEDED');
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message: string = 'Service temporarily unavailable') {
    super(message, 503, 'SERVICE_UNAVAILABLE');
  }
}

export class SkeyUnavailableError extends AppError {
  constructor(message: string = 'Skey master data source is unavailable') {
    super(message, 503, 'SKEY_UNAVAILABLE');
  }
}
