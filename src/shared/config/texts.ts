import { LIMITS } from './limits'

export const NOTICES = {
    passwordChanged: 'Пароль изменён. Войдите с новым паролем.',
    emailConfirmed: 'Email подтверждён. Войдите снова.',
}

export const LOGIN_TEXTS = {
    title: 'Вход в аккаунт',
    loginLabel: 'Email или username',
    loginPlaceholder: 'Введите email или username',
    loginRequired: 'Введите email или имя пользователя',
    passwordLabel: 'Пароль',
    passwordPlaceholder: 'Введите пароль',
    passwordRequired: 'Введите пароль',
    showPassword: 'Показать пароль',
    hidePassword: 'Скрыть пароль',
    forgot: 'Забыли пароль?',
    submit: 'Войти',
    submitting: 'Входим…',
    noAccount: 'Нет аккаунта?',
    register: 'Регистрация',
    failed: 'Не удалось войти',
}

export const PROFILE_TEXTS = {
    pendingTitle: 'Готовим ваш профиль…',
    pendingDescription: 'Это может занять несколько секунд. Страница обновится автоматически.',
    errorTitle: 'Не удалось загрузить профиль',
    retry: 'Повторить',
    logout: 'Выйти',
}

export const FORGOT_TEXTS = {
    title: 'Восстановление пароля',
    description:
        'Введите email, указанный при регистрации. Мы отправим временную ссылку для сброса пароля (действует 30 минут)',
    emailLabel: 'Email',
    emailPlaceholder: 'Введите email',
    emailInvalid: 'Введите корректный email',
    submit: 'Получить ссылку',
    sending: 'Отправляем…',
    failed: 'Не удалось отправить ссылку',
    rememberedPassword: 'Вспомнили пароль?',
    login: 'Войти',

  // Экран «письмо отправлено»
    sentAlt: 'Успешно отправлено',
    sentTitle: 'Проверьте почту',
    sentDescription: (email: string) =>
    `Если аккаунт ${email} существует, письмо придёт на этот адрес. Ссылка активна в течение 30 минут.`,
    backToLogin: 'Вернуться на страницу входа',
    notReceived: 'Не пришло письмо?',
    resend: 'Отправить повторно',
}

export const CONFIRM_EMAIL_TEXTS = {
    title: 'Подтверждение email',
    success: 'Новый email подтверждён. Теперь войдите в аккаунт снова.',
    ready: 'Подтвердите новый адрес электронной почты.',
    noToken: 'В ссылке нет токена подтверждения.',
    submit: 'Подтвердить email',
    submitting: 'Подтверждаем…',
    backToLogin: 'Вернуться ко входу',
}

export const PROFILE_PAGE_TEXTS = {
    pageTitle: 'Мой профиль',
    logout: 'Выйти',
    logoutAll: 'Выйти на всех устройствах',
    summaryLabel: 'Данные профиля',
    avatarAlt: 'Аватар',
    coins: (count: number) => `${count} монет`,

  // Имя и аватар
    profileFormLabel: 'Редактирование профиля',
    profileFormTitle: 'Имя и аватар',
    nameLabel: 'Имя',
    nameInvalid: `Введите имя от 1 до ${LIMITS.nameMax} символов`,
    avatarLabel: 'Ссылка на аватар',
    avatarInvalid: 'Укажите ссылку, начинающуюся с http:// или https://',
    avatarTooLong: 'Ссылка слишком длинная',
    avatarHint: 'Чтобы убрать аватар, оставьте ссылку пустой.',
    profileSubmit: 'Сохранить профиль',
    profileSaved: 'Профиль сохранён',

  // Логин
    usernameFormLabel: 'Смена логина',
    usernameFormTitle: 'Логин для входа',
    usernameLabel: 'Новый username',
    usernameInvalid: `От ${LIMITS.usernameMin} до ${LIMITS.usernameMax} символов: латинские буквы, цифры и _`,
    usernameSubmit: 'Изменить логин',
    usernameSaved: 'Логин изменён. Используйте его при следующем входе.',

  // Пароль
    passwordFormLabel: 'Смена пароля',
    passwordFormTitle: 'Смена пароля',
    currentPassword: 'Текущий пароль',
    currentPasswordRequired: 'Введите текущий пароль',
    newPassword: 'Новый пароль',
    confirmPassword: 'Повторите новый пароль',
    passwordsMismatch: 'Пароли не совпадают',
    passwordHint: 'После смены пароля нужно будет войти снова.',
    passwordSubmit: 'Изменить пароль',

  // Email
    emailFormLabel: 'Смена email',
    emailFormTitle: 'Смена email',
    newEmailLabel: 'Новый email',
    emailInvalid: 'Введите корректный email',
    emailPasswordLabel: 'Пароль для смены email',
    emailSubmit: 'Отправить подтверждение',
    emailSent: 'Письмо отправлено на новый адрес. Подтвердите email по ссылке из письма.',

    backToProfile: 'Назад в профиль',
}

export const REGISTER_TEXTS = {
    title: 'Регистрация',

    nameLabel: 'Имя',
    namePlaceholder: 'Иван Иванов',
    nameRequired: 'Введите имя',
    nameTooLong: `Не больше ${LIMITS.nameMax} символов`,

    usernameLabel: 'Username',
    usernamePlaceholder: '@username',
    usernameInvalid: `От ${LIMITS.usernameMin} до ${LIMITS.usernameMax} символов: латинские буквы, цифры и _`,

    emailLabel: 'Email',
    emailPlaceholder: 'example@email.com',
    emailInvalid: 'Введите корректный email',

    passwordLabel: 'Пароль',
    passwordPlaceholder: `Минимум ${LIMITS.passwordMin} символов`,

    confirmLabel: 'Подтверждение пароля',
    confirmPlaceholder: 'Повторите пароль',
    confirmRequired: 'Подтвердите пароль',
    passwordsMismatch: 'Пароли не совпадают',

    showPassword: 'Показать пароль',
    hidePassword: 'Скрыть пароль',

    submit: 'Регистрация',
    submitting: 'Создаём…',
    failed: 'Не удалось создать аккаунт',

    haveAccount: 'Уже есть аккаунт?',
    login: 'Войти',
}

export const RESET_TEXTS = {
    title: 'Восстановление пароля',

  // Ссылка без токена или устаревшая
    linkInvalid: 'Ссылка недействительна или срок её действия истёк.',
    linkInvalidAsk: 'Ссылка недействительна или срок её действия истёк. Запросите новую.',
    getNewLink: 'Получить новую ссылку',

  // Форма
    description: 'Придумайте новый пароль для вашего аккаунта.',
    passwordLabel: 'Новый пароль',
    passwordPlaceholder: `Минимум ${LIMITS.passwordMin} символов`,
    confirmLabel: 'Подтверждение пароля',
    confirmPlaceholder: 'Повторите пароль',
    confirmRequired: 'Подтвердите пароль',
    passwordsMismatch: 'Пароли не совпадают',
    showPassword: 'Показать пароль',
    hidePassword: 'Скрыть пароль',
    submit: 'Сохранить пароль',
    submitting: 'Сохраняем…',

  // Успех
    doneTitle: 'Пароль успешно изменён!',
    doneDescription: 'Теперь вы можете войти с новым паролем.',

  // Ссылка внизу
    allDone: 'Всё готово?',
    rememberedPassword: 'Вспомнили пароль?',
    login: 'Войти',
}

export const VALIDATION_TEXTS = {
    passwordTooShort: `Минимум ${LIMITS.passwordMin} символов`,
    passwordTooLong: `Не больше ${LIMITS.passwordMaxBytes} байт: для кириллицы лимит короче`,
}

export const SERVER_ERROR_TEXTS = {
    noConnection: 'Не удалось связаться с сервером. Попробуйте ещё раз.',
    defaultFallback: 'Не удалось выполнить запрос',
    serviceUnavailable: 'Сервис временно недоступен. Попробуйте ещё раз.',

  // Ответы сервера по коду ошибки
    byCode: {
    INVALID_CREDENTIALS: 'Неверный логин или пароль',
    ACCOUNT_LOCKED: 'Слишком много попыток входа. Попробуйте через 30 минут.',
    TOKEN_EXPIRED: 'Ссылка устарела или уже использована. Запросите новую.',
    } as Record<string, string>,
}

export const APP_NAME = 'CoGoal'

export const SIDEBAR_TEXTS = {
  navLabel: 'Основное меню',
  home: 'Главная',
  goals: 'Цели',
  pacts: 'Пакты',
  notifications: 'Уведомления',
  profile: 'Профиль',
  settings: 'Настройки',
}

export const HEADER_TEXTS = {
  profile: 'Профиль',
  notifications: 'Уведомления',
  coins: 'Баланс монет',
}

export const PROFILE_VIEW_TEXTS = {
  pageTitle: 'Мой профиль',
  avatarAlt: 'Аватар',
  statsLabel: 'Статистика',
  completedGoals: 'Выполнено целей',
  activeGoals: 'Активные цели',
  completedPacts: 'Завершено пактов',
  coins: 'Баланс монет',
  edit: 'Редактировать',
}

export const GOALS_TEXTS = {
  title: 'Мои цели и пакты',
  tabsLabel: 'Фильтр целей',
  tabAll: 'Все',
  tabInPact: 'В пакте',
  tabCompleted: 'Завершены',
  emptyAll: 'Пока целей нет',
  emptyInPact: 'Пока нет целей в пакте',
  emptyCompleted: 'Пока нет завершённых целей',
}

export const SIDE_CARDS_TEXTS = {
  historyTitle: 'История монет',
  historyDescription: 'Начисления и списания',
  historyLink: 'Все операции',
  achievementsTitle: 'Достижения',
  achievementsEmpty: 'Пока нет достижений',
  achievementsLink: 'Все достижения',
  lookTitle: 'Мой образ',
  lookDescription: 'Аватар, рамка и значки',
  lookLink: 'Настроить профиль',
}

export const EDIT_PROFILE_TEXTS = {
  pageTitle: 'Редактирование профиля',
  avatarAlt: 'Аватар',
  backToProfile: 'Назад в профиль',
  logout: 'Выйти',
  logoutAll: 'Выйти на всех устройствах',

  nameLabel: 'Имя',
  nameInvalid: `Введите имя от 1 до ${LIMITS.nameMax} символов`,
  usernameLabel: 'Username',
  usernameInvalid: `От ${LIMITS.usernameMin} до ${LIMITS.usernameMax} символов: латинские буквы, цифры и _`,
  emailLabel: 'Email',
  emailInvalid: 'Введите корректный email',
  emailHint: 'После сохранения на новый адрес придёт письмо со ссылкой для подтверждения',

  currentPasswordLabel: 'Текущий пароль',
  currentPasswordHint: 'Нужен, только если вы меняете email или пароль',
  currentPasswordRequired: 'Введите текущий пароль',
  newPasswordLabel: 'Новый пароль',
  newPasswordPlaceholder: `Минимум ${LIMITS.passwordMin} символов`,
  confirmPasswordLabel: 'Повторите новый пароль',
  passwordsMismatch: 'Пароли не совпадают',
  passwordHint: 'После смены пароля нужно будет войти снова',

  submit: 'Сохранить',
  submitting: 'Сохраняем…',
  nothingChanged: 'Вы ничего не изменили',
  profileSaved: 'Изменения сохранены',
  emailSent: 'Письмо отправлено на новый адрес. Подтвердите email по ссылке из письма.',
}

export const GOAL_CARD_TEXTS = {
  noPact: 'Пакта пока нет',
  inPactWith: 'В пакте с',
  makePact: 'Заключить пакт',
  details: 'Подробнее',
  coinForms: ['монета', 'монеты', 'монет'] as const,
}

export const GOALS_PAGE_TEXTS = {
  title: 'Мои цели',
  subtitle: 'Управляй своими целями и отслеживай прогресс',
  create: 'Создать цель',
  statsLabel: 'Статистика целей',
  total: 'Всего целей',
  inProgress: 'Цели в процессе',
  completed: 'Завершенные цели',
  coins: 'Баланс монет',
  listTitle: 'Мои цели',
  tabAll: 'Все',
  tabInProgress: 'В процессе',
  tabCompleted: 'Завершенные',
  tabInPact: 'В пакте',
  tabPersonal: 'Личные',
  emptyAll: 'Пока целей нет',
  emptyInProgress: 'Пока нет целей в процессе',
  emptyCompleted: 'Пока нет завершённых целей',
  emptyInPact: 'Пока нет целей в пакте',
  emptyPersonal: 'Пока нет личных целей',
}

export const CREATE_GOAL_TEXTS = {
  label: 'Создать цель',
  dialogTitle: 'Новая цель',
  loading: 'Загружаем категории и фонды…',
  loadFailed: 'Не удалось загрузить категории и фонды',
  retry: 'Повторить',
  failed: 'Не удалось создать цель',

  titleLabel: 'Название',
  titlePlaceholder: 'Например, пробежать первый марафон',
  titleRequired: 'Введите название',
  titleTooLong: `Не больше ${LIMITS.goalTitleMax} символов`,
  descriptionLabel: 'Описание',
  descriptionPlaceholder: 'Расскажите, чего хотите добиться и какого напарника ищете',
  descriptionTooLong: `Не больше ${LIMITS.goalDescriptionMax} символов`,
  categoryLabel: 'Категория',
  categoryPlaceholder: 'Выберите категорию',
  categoryRequired: 'Выберите категорию',
  deadlineLabel: 'Дедлайн',
  deadlineRequired: 'Укажите дату',
  deadlineInPast: 'Дата должна быть в будущем',
  depositLabel: 'Сумма залога, монет',
  depositPlaceholder: '500',
  depositInvalid: 'Введите сумму больше нуля',
  charityLabel: 'Благотворительный фонд',
  charityPlaceholder: 'Выберите фонд',
  charityRequired: 'Выберите фонд',
  charityHint: 'Фонд, в пользу которого может быть перечислен залог',

  milestonesTitle: 'Этапы',
  milestonesHint: 'Необязательно. Разбейте цель на шаги со своими сроками',
  milestoneTitleLabel: 'Название этапа',
  milestoneDeadlineLabel: 'Дедлайн этапа',
  milestoneTitleRequired: 'Введите название этапа',
  milestoneDeadlineRequired: 'Укажите дату этапа',
  milestoneAfterGoal: 'Не позже дедлайна цели',
  addMilestone: 'Добавить этап',
  removeMilestone: 'Удалить этап',

  inviteLabel: 'Пригласить напарника',
  invitePlaceholder: 'username напарника',
  inviteHint: 'Необязательно. Если не указывать, цель появится в ленте',
  inviteInvalid: 'Некорректный username',

  cancel: 'Отмена',
  submit: 'Создать цель',
  submitting: 'Создаём…',
  successTitle: 'Цель создана',
  successText: 'Она появится в списке «Мои цели»',
  done: 'Готово',
}

export const MODAL_TEXTS = {
  close: 'Закрыть',
}

export const GOAL_DETAILS_TEXTS = {
  dialogTitle: 'Подробности цели',
  loading: 'Загружаем цель…',
  loadFailed: 'Не удалось загрузить цель',
  retry: 'Повторить',
  deadline: 'Дедлайн',
  deposit: 'Залог',
  charity: 'Благотворительный фонд',
  created: 'Создана',
  noDescription: 'Описание не указано',
  milestones: 'Этапы',
  noMilestones: 'Этапов нет',
  statusActive: 'Активна',
  statusCompleted: 'Завершена',
  statusCancelled: 'Отменена',
  milestonePending: 'Ожидает',
  milestoneInProgress: 'В работе',
  milestoneCompleted: 'Выполнен',
  milestoneFailed: 'Не выполнен',
  close: 'Закрыть',
}

export const FEED_TEXTS = {
  title: 'Лента целей',
  searchLabel: 'Поиск',
  searchPlaceholder: 'Найти цель или напарника',
  category: 'Категория',
  deadline: 'Дедлайн',
  deadlineWeek: 'В течение недели',
  deadlineMonth: 'В течение месяца',
  deposit: 'Залог',
  depositLow: 'До 200 монет',
  depositMedium: 'От 201 до 500 монет',
  depositHigh: 'Более 500 монет',
  sortLabel: 'Сортировка',
  sortDeadlineAsc: 'Ближайший дедлайн',
  sortDeadlineDesc: 'Дальний дедлайн',
  sortNewest: 'Сначала новые',
  emptyAll: 'В ленте пока нет целей',
  emptyFiltered: 'Ничего не найдено. Попробуйте изменить фильтры',
  participantForms: ['участник', 'участника', 'участников'] as const,
}

export const GOAL_ROW_TEXTS = {
  statusInProgress: 'В процессе',
  statusCompleted: 'Завершена',
  createdOn: 'Создана',
  progress: 'Прогресс',
  of: 'из',
  noMilestones: 'Без этапов',
  milestoneForms: ['этапа', 'этапов', 'этапов'] as const,
  deadline: 'Дедлайн',
  deposit: 'Залог',
  pactActive: 'Есть активный пакт',
  pactDone: 'Пакт завершён',
  noPact: 'Пакта пока нет',
  details: 'Подробнее',
}

export const SETTINGS_TEXTS = {
  title: 'Настройки',
  subtitle: 'Аккаунт и помощь',
  accountTitle: 'Аккаунт',
  emailLabel: 'Email',
  usernameLabel: 'Username',
  editProfile: 'Редактировать профиль',
  editProfileHint: 'Имя, username, email и пароль меняются на странице редактирования',
  logout: 'Выйти',
  logoutAll: 'Выйти на всех устройствах',
}

export const SUPPORT_TEXTS = {
  title: 'Поддержка',
  description: 'Что-то не работает или есть вопрос? Опишите проблему, и мы ответим',
  subjectLabel: 'Тема',
  subjectPlaceholder: 'Например, не вернулся залог',
  subjectRequired: 'Введите тему',
  subjectTooLong: `Не больше ${LIMITS.ticketSubjectMax} символов`,
  descriptionLabel: 'Описание',
  descriptionPlaceholder: 'Расскажите подробнее, что произошло',
  descriptionRequired: 'Опишите проблему',
  descriptionTooLong: `Не больше ${LIMITS.ticketDescriptionMax} символов`,
  submit: 'Отправить',
  submitting: 'Отправляем…',
  sent: 'Обращение отправлено. Ответ появится в списке ниже',
  failed: 'Не удалось отправить обращение',
  listTitle: 'Мои обращения',
  listLoading: 'Загружаем обращения…',
  listFailed: 'Не удалось загрузить обращения',
  retry: 'Повторить',
  listEmpty: 'Обращений пока нет',
  adminComment: 'Ответ поддержки',
  statusOpen: 'Открыто',
  statusInProgress: 'В работе',
  statusResolved: 'Решено',
  statusRejected: 'Отклонено',
}

export const NOTIFICATIONS_TEXTS = {
  title: 'Уведомления',
  markAllRead: 'Отметить все как прочитанные',
  empty: 'Уведомлений пока нет',
  loading: 'Загружаем уведомления…',
  loadFailed: 'Не удалось загрузить уведомления',
  retry: 'Повторить',
  unread: 'Не прочитано.',
  justNow: 'только что',
  bellWithCount: (count: number) => `Уведомления, непрочитанных: ${count}`,
}