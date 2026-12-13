export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
    public readonly statusCode: number = 400,
  ) {
    super(message);
    this.name = 'AppError';
  }

  static notFound(entity: string, id: string | number): AppError {
    return new AppError('NOT_FOUND', `${entity} with id=${id} not found`, undefined, 404);
  }

  static validation(message: string, details?: unknown): AppError {
    return new AppError('VALIDATION_ERROR', message, details, 400);
  }

  static businessRule(message: string, details?: unknown): AppError {
    return new AppError('BUSINESS_RULE_VIOLATION', message, details, 400);
  }

  static unauthenticated(message = 'Требуется аутентификация'): AppError {
    return new AppError('UNAUTHENTICATED', message, undefined, 401);
  }

  static unauthorized(message = 'Недостаточно прав доступа'): AppError {
    return new AppError('UNAUTHORIZED', message, undefined, 403);
  }

  static internal(message = 'Internal server error', details?: unknown): AppError {
    return new AppError('INTERNAL_ERROR', message, details, 500);
  }
}
