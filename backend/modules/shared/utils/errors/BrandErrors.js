/**
 * Custom error classes for Brand module
 * Provides better error handling and HTTP status code mapping
 */

class BrandError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

class BrandNotFoundError extends BrandError {
  constructor(message = 'Бренд не найден') {
    super(message, 404);
  }
}

class BrandAlreadyExistsError extends BrandError {
  constructor(brandName) {
    super(`Бренд с именем "${brandName}" уже существует`, 400);
  }
}

class MemberNotFoundError extends BrandError {
  constructor(message = 'Участник не найден') {
    super(message, 404);
  }
}

class InsufficientPermissionsError extends BrandError {
  constructor(message = 'У вас нет прав для выполнения этого действия') {
    super(message, 403);
  }
}

class MemberAlreadyExistsError extends BrandError {
  constructor(message = 'Пользователь уже является участником бренда') {
    super(message, 400);
  }
}

class InviteNotFoundError extends BrandError {
  constructor(message = 'Приглашение не найдено') {
    super(message, 404);
  }
}

class InviteAlreadyExistsError extends BrandError {
  constructor(message = 'Приглашение уже отправлено') {
    super(message, 400);
  }
}

class InviteAlreadyProcessedError extends BrandError {
  constructor(message = 'Приглашение уже обработано') {
    super(message, 400);
  }
}

class InviteExpiredError extends BrandError {
  constructor(message = 'Срок действия приглашения истек') {
    super(message, 400);
  }
}

class InvalidRoleError extends BrandError {
  constructor(message = 'Необходимо указать корректную роль') {
    super(message, 400);
  }
}

class CannotRemoveCreatorError extends BrandError {
  constructor(message = 'Невозможно удалить создателя бренда') {
    super(message, 403);
  }
}

class CannotChangeCreatorRoleError extends BrandError {
  constructor(message = 'Вы не можете изменить роль руководителя') {
    super(message, 400);
  }
}

class ValidationError extends BrandError {
  constructor(message) {
    super(message, 400);
  }
}

module.exports = {
  BrandError,
  BrandNotFoundError,
  BrandAlreadyExistsError,
  MemberNotFoundError,
  InsufficientPermissionsError,
  MemberAlreadyExistsError,
  InviteNotFoundError,
  InviteAlreadyExistsError,
  InviteAlreadyProcessedError,
  InviteExpiredError,
  InvalidRoleError,
  CannotRemoveCreatorError,
  CannotChangeCreatorRoleError,
  ValidationError,
};

