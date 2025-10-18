// Константы для работы с брендами

// Роли участников бренда
const BRAND_ROLES = {
  MEMBER: 'member',
  DESIGNER: 'дизайнер',
  MANAGER: 'менеджер',
  CREATIVE_DIRECTOR: 'креативный директор',
  LEADER: 'руководитель',
  ADMIN: 'admin',
};

// Валидные роли (массив для проверки)
const VALID_ROLES = Object.values(BRAND_ROLES);

// Роли с правами администрирования
const ADMIN_ROLES = [BRAND_ROLES.LEADER, BRAND_ROLES.ADMIN];

// Типы статистик бренда
const BRAND_STAT_TYPES = {
  REPUTATION: 'reputation',
  PROFITABILITY: 'profitability',
  INNOVATION: 'innovation',
};

// Валидные типы статистик
const VALID_STAT_TYPES = Object.values(BRAND_STAT_TYPES);

// Статусы приглашений
const INVITE_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
};

// Константы для расчета уровня бренда
const BRAND_LEVEL_CONSTANTS = {
  STATS_PER_LEVEL: 30,
  BASE_LEVEL: 1,
};

// Время действия приглашений (в миллисекундах)
const INVITE_EXPIRATION_TIME = 7 * 24 * 60 * 60 * 1000; // 7 дней

// Пути для файлов
const FILE_PATHS = {
  DEFAULT_LOGO: '/logos/default.png',
  UPLOADS_PREFIX: '/uploads/',
  LOGOS_DIR: '/uploads/logos/',
};

// Сообщения об ошибках
const ERROR_MESSAGES = {
  // Общие ошибки
  SERVER_ERROR: 'Ошибка сервера',
  BRAND_NOT_FOUND: 'Бренд не найден',
  USER_NOT_FOUND: 'Пользователь не найден',
  ACCESS_DENIED: 'У вас нет прав для выполнения данного действия',
  
  // Ошибки создания бренда
  BRAND_NAME_REQUIRED: 'Название бренда обязательно',
  BRAND_NAME_EXISTS: 'Бренд с таким именем уже существует',
  BRAND_CREATE_ERROR: 'Ошибка сервера при создании бренда',
  
  // Ошибки обновления бренда
  BRAND_UPDATE_ACCESS_DENIED: 'У вас нет прав для обновления этого бренда',
  BRAND_UPDATE_ERROR: 'Ошибка сервера при обновлении бренда',
  
  // Ошибки удаления бренда
  BRAND_DELETE_ACCESS_DENIED: 'У вас нет прав для удаления этого бренда',
  BRAND_DELETE_ERROR: 'Ошибка сервера при удалении бренда',
  
  // Ошибки участников
  MEMBER_NOT_FOUND: 'Участник не найден',
  MEMBER_ALREADY_EXISTS: 'Пользователь уже является участником бренда',
  MEMBER_REMOVE_ACCESS_DENIED: 'У вас нет прав для удаления участника',
  MEMBER_CANNOT_REMOVE_CREATOR: 'Невозможно удалить создателя бренда',
  MEMBER_ROLE_CHANGE_DENIED: 'У вас нет прав для изменения ролей участников',
  MEMBER_CANNOT_CHANGE_LEADER_ROLE: 'Вы не можете изменить роль руководителя',
  
  // Ошибки приглашений
  INVITE_NOT_FOUND: 'Приглашение не найдено',
  INVITE_ALREADY_SENT: 'Приглашение уже отправлено пользователю',
  INVITE_ALREADY_PROCESSED: 'Приглашение уже обработано',
  INVITE_EXPIRED: 'Срок действия приглашения истек',
  INVITE_WRONG_USER: 'Это приглашение адресовано другому пользователю',
  INVITE_ACCESS_DENIED: 'У вас нет прав для отправки приглашений',
  
  // Ошибки выхода из бренда
  NOT_BRAND_MEMBER: 'Вы не являетесь участником этого бренда',
  LEADER_CANNOT_LEAVE: 'Создатель не может покинуть бренд. Сначала передайте права управления или удалите бренд.',
  
  // Ошибки заявок
  REQUEST_ALREADY_SENT: 'Заявка уже отправлена',
  NO_BRAND_OWNER: 'У бренда нет владельца',
  
  // Ошибки статистик
  INVALID_STAT_TYPE: 'Неверный тип характеристики',
  INVALID_STAT_AMOUNT: 'Некорректное значение для повышения',
  STAT_IMPROVEMENT_ACCESS_DENIED: 'У вас нет прав для улучшения бренда',
  
  // Ошибки валидации
  INVALID_ROLE: 'Необходимо указать корректную роль',
  INVALID_REFERRAL_CODE: 'Некорректный реферальный код',
};

// Сообщения об успехе
const SUCCESS_MESSAGES = {
  BRAND_CREATED: 'Бренд успешно создан',
  BRAND_UPDATED: 'Бренд успешно обновлен',
  BRAND_DELETED: 'Бренд успешно удален',
  MEMBER_ROLE_CHANGED: 'Роль участника успешно изменена',
  MEMBER_REMOVED: 'Участник успешно удален из бренда',
  INVITE_SENT: 'Приглашение успешно отправлено',
  INVITE_ACCEPTED: 'Приглашение принято',
  INVITE_REJECTED: 'Приглашение отклонено',
  REQUEST_APPROVED: 'Заявка одобрена, пользователь добавлен в бренд',
  REQUEST_REJECTED: 'Заявка отклонена',
  REQUEST_SENT: 'Заявка на вступление успешно отправлена',
  LEFT_BRAND: 'Вы успешно покинули бренд',
  JOINED_BRAND: 'Вы успешно присоединились к бренду',
  STAT_IMPROVED: 'Характеристика успешно улучшена',
};

module.exports = {
  BRAND_ROLES,
  VALID_ROLES,
  ADMIN_ROLES,
  BRAND_STAT_TYPES,
  VALID_STAT_TYPES,
  INVITE_STATUS,
  BRAND_LEVEL_CONSTANTS,
  INVITE_EXPIRATION_TIME,
  FILE_PATHS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};
