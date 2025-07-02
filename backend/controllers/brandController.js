const { Brand, BrandMember, BrandInvite, User, Transaction, sequelize } = require('../models');
const path = require('path');
const fs = require('fs');

// Создание директории для загрузки, если она не существует
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Создание нового бренда
exports.createBrand = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Проверка наличия обязательных полей
    if (!req.body || !req.body.name) {
      return res.status(400).json({ message: 'Название бренда обязательно' });
    }

    const { name, description } = req.body;
    let logo = req.body.logo || '/logos/default.png';

    // Обработка загрузки логотипа, если есть
    if (req.file) {
      try {
        logo = `/uploads/logos/${req.file.filename}`;
      } catch (fileError) {
        console.error('Ошибка при обработке файла:', fileError);
        return res.status(500).json({ message: 'Ошибка при загрузке логотипа' });
      }
    }

    // Проверка на существование бренда с таким именем
    const existingBrand = await Brand.findOne({ where: { name } });
    if (existingBrand) {
      return res.status(400).json({ message: 'Бренд с таким именем уже существует' });
    }

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Создание бренда
      const brand = await Brand.create({
        name,
        description,
        logo,
        creatorId: userId,
        reputation: 0,
        profitability: 0,
        innovation: 0
      }, { transaction: t });

      // Добавление создателя как участника с ролью руководитель
      await BrandMember.create({
        userId,
        brandId: brand.id,
        role: 'руководитель',  // Изменено с 'creator' на 'руководитель'
        joinedAt: new Date()
      }, { transaction: t });

      await t.commit();

      res.status(201).json({
        message: 'Бренд успешно создан',
        brand
      });
    } catch (error) {
      await t.rollback();
      console.error('Ошибка при транзакции:', error);
      throw error;
    }
  } catch (error) {
    console.error('Детальная ошибка при создании бренда:', error);
    res.status(500).json({ message: 'Ошибка сервера при создании бренда' });
  }
};

// Получение всех брендов
exports.getAllBrands = async (req, res) => {
  try {
    const brands = await Brand.findAll({
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar'],
          through: { attributes: [] }
        }
      ]
    });

    res.status(200).json(brands);
  } catch (error) {
    console.error('Ошибка при получении брендов:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении брендов' });
  }
};

// Получение бренда по ID
exports.getBrandById = async (req, res) => {
  try {
    const { id } = req.params;
    const brand = await Brand.findByPk(id, {
      include: [
        {
          model: BrandMember,
          include: [
            {
              model: User,
              attributes: ['id', 'username', 'avatar']
            }
          ]
        }
      ]
    });

    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    res.status(200).json(brand);
  } catch (error) {
    console.error('Ошибка при получении бренда:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении бренда' });
  }
};

// Обновление бренда
exports.updateBrand = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { name, description, reputation, profitability, innovation } = req.body;
    let logo = req.body.logo;

    // Проверка существования бренда
    const brand = await Brand.findByPk(id);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    // Проверка прав пользователя (только создатель или админ могут обновлять)
    const member = await BrandMember.findOne({
      where: {
        brandId: id,
        userId,
        role: ['руководитель', 'admin']
      }
    });

    if (!member) {
      return res.status(403).json({ message: 'У вас нет прав для обновления этого бренда' });
    }

    // Обновление логотипа, если есть
    if (req.file) {
      try {
        // Удаление старого логотипа, если он не дефолтный
        if (brand.logo !== '/logos/default.png' && brand.logo.startsWith('/uploads/')) {
          const logoPath = path.join(__dirname, '..', brand.logo);
          if (fs.existsSync(logoPath)) {
            fs.unlinkSync(logoPath);
          }
        }
        brand.logo = `/uploads/logos/${req.file.filename}`;
      } catch (fileError) {
        console.error('Ошибка при обработке файла:', fileError);
        // Продолжаем выполнение без обновления логотипа
      }
    }

    // Обновление остальных полей
    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (logo) updateData.logo = logo;
    if (reputation !== undefined) updateData.reputation = reputation;
    if (profitability !== undefined) updateData.profitability = profitability;
    if (innovation !== undefined) updateData.innovation = innovation;

    await brand.update(updateData);

    res.status(200).json({
      message: 'Бренд успешно обновлен',
      brand
    });
  } catch (error) {
    console.error('Ошибка при обновлении бренда:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении бренда' });
  }
};

// Удаление бренда
exports.deleteBrand = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Проверка существования бренда
    const brand = await Brand.findByPk(id);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    // Проверка прав пользователя (только создатель может удалить)
    if (brand.creatorId !== userId) {
      return res.status(403).json({ message: 'У вас нет прав для удаления этого бренда' });
    }

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Удаление логотипа, если он не дефолтный
      if (brand.logo && brand.logo !== '/logos/default.png' && brand.logo.startsWith('/uploads/')) {
        const logoPath = path.join(__dirname, '..', brand.logo);
        if (fs.existsSync(logoPath)) {
          fs.unlinkSync(logoPath);
        }
      }

      // Удаление участников бренда
      await BrandMember.destroy({ where: { brandId: id }, transaction: t });

      // Удаление приглашений/заявок
      await BrandInvite.destroy({ where: { brandId: id }, transaction: t });

      // Удаление бренда
      await brand.destroy({ transaction: t });

      await t.commit();

      res.status(204).send();
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при удалении бренда:', error);
    res.status(500).json({ message: 'Ошибка сервера при удалении бренда' });
  }
};

// Получение брендов пользователя
exports.getUserBrands = async (req, res) => {
  try {
    const userId = req.user.id;

    // Находим все записи об участии пользователя в брендах
    const brandMembers = await BrandMember.findAll({
      where: { userId },
      include: [
        {
          model: Brand,
          attributes: ['id', 'name', 'description', 'logo', 'creatorId', 'membersCount', 'level']
        }
      ]
    });

    // Извлекаем бренды из записей
    const brands = brandMembers.map(member => ({
      ...member.Brand.toJSON(),
      role: member.role
    }));

    res.status(200).json(brands);
  } catch (error) {
    console.error('Ошибка при получении брендов пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении брендов пользователя' });
  }
};

// Изменение роли участника бренда
exports.changeMemberRole = async (req, res) => {
  try {
    const { memberId } = req.params;
    const { role } = req.body;
    const userId = req.user.id;

    console.log(`Запрос на изменение роли участника ${memberId} на ${role}`);
    
    if (!role) {
      return res.status(400).json({ message: 'Необходимо указать новую роль' });
    }

    // Поиск записи о членстве
    const member = await BrandMember.findByPk(memberId, {
      include: [{ model: Brand }]
    });

    if (!member) {
      return res.status(404).json({ message: 'Участник не найден' });
    }

    console.log(`Текущая роль участника: ${member.role}`);

    // Проверка прав (только руководитель или админ может изменять роли)
    const requester = await BrandMember.findOne({
      where: {
        userId,
        brandId: member.brandId,
        role: ['руководитель', 'admin']
      }
    });

    if (!requester) {
      console.log(`Отказано в доступе пользователю ${userId}. Нет прав руководителя/админа`);
      return res.status(403).json({ message: 'У вас нет прав для изменения ролей участников' });
    }

    // Запрет на понижение руководителя (только сам руководитель может отказаться от роли)
    if (member.role === 'руководитель' && userId !== member.userId) {
      return res.status(400).json({ message: 'Вы не можете изменить роль руководителя' });
    }

    // Проверка правильности новой роли - расширенный список ролей
    const validRoles = [
      'member', 
      'дизайнер', 
      'менеджер', 
      'креативный директор', 
      'руководитель',
      'admin'
    ];
    
    if (!validRoles.includes(role)) {
      console.log(`Некорректная роль: ${role}`);
      return res.status(400).json({ message: `Указана некорректная роль: ${role}` });
    }

    console.log(`Обновление роли с ${member.role} на ${role}`);
    
    // Обновляем роль
    await member.update({ role });

    res.status(200).json({
      message: 'Роль участника успешно изменена',
      member: {
        id: member.id,
        userId: member.userId,
        brandId: member.brandId,
        role: member.role
      }
    });
  } catch (error) {
    console.error('Детальная ошибка при изменении роли участника:', error);
    res.status(500).json({ message: 'Ошибка сервера при изменении роли участника' });
  }
};

// Удаление участника бренда
exports.removeMember = async (req, res) => {
  try {
    const { memberId } = req.params;
    const userId = req.user.id;

    // Проверка существования участника
    const member = await BrandMember.findByPk(memberId, {
      include: [
        {
          model: Brand,
          attributes: ['id', 'creatorId']
        },
        {
          model: User,
          attributes: ['id', 'username']
        }
      ]
    });

    if (!member) {
      return res.status(404).json({ message: 'Участник не найден' });
    }

    // Проверка прав доступа (руководитель или админ)
    const requesterMember = await BrandMember.findOne({
      where: {
        userId,
        brandId: member.brandId,
        role: ['руководитель', 'admin']
      }
    });

    if (!requesterMember) {
      return res.status(403).json({ message: 'У вас нет прав для удаления участника' });
    }

    // Нельзя удалить создателя бренда
    if (member.Brand.creatorId === member.userId) {
      return res.status(403).json({ message: 'Невозможно удалить создателя бренда' });
    }

    // Обновить счетчик участников бренда
    await Brand.decrement('membersCount', { by: 1, where: { id: member.brandId } });

    // Удаление участника
    await member.destroy();

    res.status(200).json({
      message: 'Участник успешно удален из бренда',
      removedMember: {
        id: member.userId,
        username: member.User?.username || 'Пользователь'
      }
    });
  } catch (error) {
    console.error('Ошибка при удалении участника:', error);
    res.status(500).json({ message: 'Ошибка сервера при удалении участника' });
  }
};

// Повышение уровня характеристик бренда
exports.improveBrandStat = async (req, res) => {
  try {
    const { brandId } = req.params;
    const { statType, amount } = req.body;
    const userId = req.user.id;

    // Проверка существования бренда
    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    // Проверка членства пользователя
    const member = await BrandMember.findOne({
      where: {
        userId,
        brandId,
        role: ['руководитель', 'admin']
      }
    });

    if (!member) {
      return res.status(403).json({ message: 'У вас нет прав для улучшения бренда' });
    }

    // Проверка типа статистики
    if (!['reputation', 'profitability', 'innovation'].includes(statType)) {
      return res.status(400).json({ message: 'Неверный тип характеристики' });
    }

    // Проверка суммы
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Некорректное значение для повышения' });
    }

    // Обновление статистики бренда
    const updateData = {};
    updateData[statType] = brand[statType] + amount;

    // Если одна из характеристик достигает определенного порога, повышаем уровень бренда
    const totalStats = brand.reputation + brand.profitability + brand.innovation + amount;
    const newLevel = Math.floor(totalStats / 30) + 1;

    if (newLevel > brand.level) {
      updateData.level = newLevel;
      updateData.experience = 0;
    } else {
      updateData.experience = brand.experience + amount;
    }

    await brand.update(updateData);

    res.status(200).json({
      message: `Характеристика ${statType} успешно улучшена`,
      brand: await Brand.findByPk(brandId)
    });
  } catch (error) {
    console.error('Ошибка при улучшении характеристики:', error);
    res.status(500).json({ message: 'Ошибка сервера при улучшении характеристики' });
  }
};

// Получение статистики бренда
exports.getBrandStats = async (req, res) => {
  try {
    const { brandId } = req.params;

    // Проверка существования бренда
    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    // Формируем объект со статистикой
    const stats = {
      reputation: brand.reputation,
      profitability: brand.profitability,
      innovation: brand.innovation,
      level: brand.level,
      experience: brand.experience,
      totalMembers: brand.membersCount
    };

    res.status(200).json(stats);
  } catch (error) {
    console.error('Ошибка при получении статистики бренда:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении статистики бренда' });
  }
};

// Приглашение пользователя в бренд
exports.inviteUser = async (req, res) => {
  try {
    const { brandId, userId, role } = req.body;
    const inviterId = req.user.id;

    // Проверка существования бренда
    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    // Проверка права приглашать (только создатель или админ)
    const inviter = await BrandMember.findOne({
      where: {
        userId: inviterId,
        brandId,
        role: ['руководитель', 'admin']
      }
    });

    if (!inviter) {
      return res.status(403).json({ message: 'У вас нет прав для отправки приглашений' });
    }

    // Проверка наличия пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    // Проверка, что пользователь уже не состоит в бренде
    const existingMember = await BrandMember.findOne({
      where: {
        userId,
        brandId
      }
    });

    if (existingMember) {
      return res.status(400).json({ message: 'Пользователь уже является участником бренда' });
    }

    // Проверка наличия активного приглашения
    const existingInvite = await BrandInvite.findOne({
      where: {
        userId,
        brandId,
        status: 'pending'
      }
    });

    if (existingInvite) {
      return res.status(400).json({ message: 'Приглашение уже отправлено пользователю' });
    }

    // Создание приглашения
    const invite = await BrandInvite.create({
      brandId,
      userId,
      inviterId,
      role: role || 'member',
      status: 'pending',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 дней
    });

    res.status(201).json({
      message: 'Приглашение успешно отправлено',
      invite
    });
  } catch (error) {
    console.error('Ошибка при отправке приглашения:', error);
    res.status(500).json({ message: 'Ошибка сервера при отправке приглашения' });
  }
};

// Принятие приглашения в бренд
exports.acceptInvite = async (req, res) => {
  try {
    const { inviteId } = req.params;
    const userId = req.user.id;

    // Поиск приглашения
    const invite = await BrandInvite.findByPk(inviteId, {
      include: [{ model: Brand }]
    });

    if (!invite) {
      return res.status(404).json({ message: 'Приглашение не найдено' });
    }

    // Проверка, что приглашение адресовано текущему пользователю
    if (invite.userId !== userId) {
      return res.status(403).json({ message: 'Это приглашение адресовано другому пользователю' });
    }

    // Проверка статуса приглашения
    if (invite.status !== 'pending') {
      return res.status(400).json({ message: 'Приглашение уже обработано' });
    }

    // Проверка срока действия
    if (new Date() > invite.expiresAt) {
      await invite.update({ status: 'expired' });
      return res.status(400).json({ message: 'Срок действия приглашения истек' });
    }

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Создание записи о членстве пользователя в бренде
      await BrandMember.create({
        userId,
        brandId: invite.brandId,
        role: invite.role,
        joinedAt: new Date()
      }, { transaction: t });

      // Обновление статуса приглашения
      await invite.update({ status: 'accepted' }, { transaction: t });

      // Увеличение счетчика участников бренда
      await invite.Brand.increment('membersCount', { by: 1, transaction: t });

      await t.commit();

      res.status(200).json({
        message: 'Приглашение принято',
        brand: invite.Brand
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при принятии приглашения:', error);
    res.status(500).json({ message: 'Ошибка сервера при принятии приглашения' });
  }
};

// Отклонение приглашения в бренд
exports.rejectInvite = async (req, res) => {
  try {
    const { inviteId } = req.params;
    const userId = req.user.id;

    // Поиск приглашения
    const invite = await BrandInvite.findByPk(inviteId);

    if (!invite) {
      return res.status(404).json({ message: 'Приглашение не найдено' });
    }

    // Проверка, что приглашение адресовано текущему пользователю
    if (invite.userId !== userId) {
      return res.status(403).json({ message: 'Это приглашение адресовано другому пользователю' });
    }

    // Проверка статуса приглашения
    if (invite.status !== 'pending') {
      return res.status(400).json({ message: 'Приглашение уже обработано' });
    }

    // Обновление статуса приглашения
    await invite.update({ status: 'rejected' });

    res.status(200).json({
      message: 'Приглашение отклонено'
    });
  } catch (error) {
    console.error('Ошибка при отклонении приглашения:', error);
    res.status(500).json({ message: 'Ошибка сервера при отклонении приглашения' });
  }
};

// Одобрение заявки руководителем бренда
exports.approveMemberRequest = async (req, res) => {
  try {
    const { inviteId } = req.params;
    const userId = req.user.id;
    
    // Поиск приглашения
    const invite = await BrandInvite.findByPk(inviteId, {
      include: [{ model: Brand }]
    });
    
    if (!invite) {
      return res.status(404).json({ message: 'Заявка не найдена' });
    }
    
    // Проверка статуса заявки
    if (invite.status !== 'pending') {
      return res.status(400).json({ message: 'Заявка уже обработана' });
    }
    
    // Проверяем, что текущий пользователь является руководителем бренда
    const isLeader = await BrandMember.findOne({
      where: {
        userId,
        brandId: invite.brandId,
        role: ['руководитель', 'admin']
      }
    });
    
    if (!isLeader) {
      return res.status(403).json({ message: 'У вас нет прав для одобрения заявок' });
    }
    
    // Начало транзакции
    const t = await sequelize.transaction();
    
    try {
      // Создание записи о членстве пользователя в бренде
      await BrandMember.create({
        userId: invite.userId,
        brandId: invite.brandId,
        role: invite.role || 'member',
        joinedAt: new Date()
      }, { transaction: t });
      
      // Обновление статуса приглашения
      await invite.update({ status: 'accepted' }, { transaction: t });
      
      // Увеличение счетчика участников бренда
      await Brand.increment('membersCount', { 
        by: 1, 
        where: { id: invite.brandId },
        transaction: t 
      });
      
      await t.commit();
      
      res.status(200).json({
        message: 'Заявка одобрена, пользователь добавлен в бренд'
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при одобрении заявки:', error);
    res.status(500).json({ message: 'Ошибка сервера при одобрении заявки' });
  }
};

// Отклонение заявки руководителем бренда
exports.rejectMemberRequest = async (req, res) => {
  try {
    const { inviteId } = req.params;
    const userId = req.user.id;
    
    // Поиск приглашения
    const invite = await BrandInvite.findByPk(inviteId, {
      include: [{ model: Brand }]
    });
    
    if (!invite) {
      return res.status(404).json({ message: 'Заявка не найдена' });
    }
    
    // Проверка статуса заявки
    if (invite.status !== 'pending') {
      return res.status(400).json({ message: 'Заявка уже обработана' });
    }
    
    // Проверяем, что текущий пользователь является руководителем бренда
    const isLeader = await BrandMember.findOne({
      where: {
        userId,
        brandId: invite.brandId,
        role: ['руководитель', 'admin']
      }
    });
    
    if (!isLeader) {
      return res.status(403).json({ message: 'У вас нет прав для отклонения заявок' });
    }
    
    // Обновление статуса приглашения
    await invite.update({ status: 'rejected' });
    
    res.status(200).json({
      message: 'Заявка отклонена'
    });
  } catch (error) {
    console.error('Ошибка при отклонении заявки:', error);
    res.status(500).json({ message: 'Ошибка сервера при отклонении заявки' });
  }
};

// Выход пользователя из бренда
exports.leaveBrand = async (req, res) => {
  try {
    const { brandId } = req.params;
    const userId = req.user.id;

    // Поиск записи о членстве
    const member = await BrandMember.findOne({
      where: { 
        userId, 
        brandId 
      },
      include: [{ model: Brand }]
    });

    if (!member) {
      return res.status(404).json({ message: 'Вы не являетесь участником этого бренда' });
    }

    // Проверка, не является ли пользователь создателем бренда
    if (member.role === 'руководитель') {
      return res.status(400).json({ message: 'Создатель не может покинуть бренд. Сначала передайте права управления или удалите бренд.' });
    }

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Удаление записи о членстве
      await member.destroy({ transaction: t });

      // Уменьшение счетчика участников бренда
      await member.Brand.decrement('membersCount', { by: 1, transaction: t });

      await t.commit();

      res.status(200).json({
        message: 'Вы успешно покинули бренд'
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при выходе из бренда:', error);
    res.status(500).json({ message: 'Ошибка сервера при выходе из бренда' });
  }
};

// Отправка заявки на вступление в бренд
exports.joinBrandRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { brandId } = req.body;

    // Проверка существования бренда
    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    // Проверка, не состоит ли пользователь уже в бренде
    const existingMember = await BrandMember.findOne({
      where: {
        userId,
        brandId
      }
    });

    if (existingMember) {
      return res.status(400).json({ message: 'Вы уже являетесь участником этого бренда' });
    }

    // Проверка наличия активной заявки
    const existingInvite = await BrandInvite.findOne({
      where: {
        userId,
        brandId,
        status: 'pending'
      }
    });

    if (existingInvite) {
      return res.status(400).json({ message: 'Заявка уже отправлена' });
    }

    // Получаем владельца бренда
    const brandOwner = await BrandMember.findOne({
      where: {
        brandId,
        role: 'руководитель'
      }
    });

    if (!brandOwner) {
      return res.status(400).json({ message: 'У бренда нет владельца' });
    }

    // Создание заявки (по сути то же самое, что инвайт)
    const invite = await BrandInvite.create({
      brandId,
      userId,
      inviterId: userId, // Пользователь сам отправил заявку
      status: 'pending',
      message: 'Заявка на вступление в бренд',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 дней
    });

    res.status(201).json({
      message: 'Заявка на вступление успешно отправлена',
      invite
    });
  } catch (error) {
    console.error('Ошибка при отправке заявки на вступление:', error);
    res.status(500).json({ message: 'Ошибка сервера при отправке заявки' });
  }
};

// Получение всех заявок для бренда
exports.getBrandInvites = async (req, res) => {
  try {
    const { brandId } = req.params;
    const userId = req.user.id;

    // Проверка прав доступа (только создатель или админ)
    const member = await BrandMember.findOne({
      where: {
        userId,
        brandId,
        role: ['руководитель', 'admin']
      }
    });

    if (!member) {
      return res.status(403).json({ message: 'У вас нет прав для просмотра заявок' });
    }

    // Получение всех приглашений/заявок для данного бренда
    const invites = await BrandInvite.findAll({
      where: { brandId },
      include: [
        {
          model: User,
          as: 'invitedUser',
          attributes: ['id', 'username', 'avatar', 'level']
        },
        {
          model: User,
          as: 'inviter',
          attributes: ['id', 'username']
        }
      ]
    });

    // Преобразуем для удобства фронтенда
    const transformedInvites = invites.map(invite => ({
      id: invite.id,
      status: invite.status,
      message: invite.message,
      createdAt: invite.createdAt,
      expiresAt: invite.expiresAt,
      user: invite.invitedUser,
      inviter: invite.inviter
    }));

    res.status(200).json(transformedInvites);
  } catch (error) {
    console.error('Ошибка при получении заявок:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении заявок' });
  }
};

// Генерация реферальной ссылки для приглашения в бренд
exports.generateReferralLink = async (req, res) => {
  try {
    const { brandId } = req.params;
    const { role = 'member' } = req.body;
    const userId = req.user.id;

    // Проверка существования бренда
    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    // Проверка прав пользователя
    const member = await BrandMember.findOne({
      where: {
        userId,
        brandId,
        role: ['руководитель', 'admin']
      }
    });

    if (!member) {
      return res.status(403).json({ message: 'У вас нет прав для создания приглашений' });
    }

    // Создаем уникальный код для ссылки
    const referralCode = `${brandId}-${userId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // В реальном приложении здесь мы бы сохраняли этот код в базе данных
    // с ограниченным сроком действия

    res.status(200).json({
      referralCode,
      brandId,
      role
    });
  } catch (error) {
    console.error('Ошибка при генерации реферальной ссылки:', error);
    res.status(500).json({ message: 'Ошибка сервера при генерации реферальной ссылки' });
  }
};

// Обработка реферальной ссылки
exports.processReferralLink = async (req, res) => {
  try {
    const { referralCode } = req.body;
    const userId = req.user.id;

    // В реальном приложении здесь мы бы искали код в базе данных
    // и проверяли его срок действия

    // Извлекаем ID бренда из кода
    const brandIdMatch = referralCode.match(/^(\d+)-/);
    if (!brandIdMatch) {
      return res.status(400).json({ message: 'Некорректный реферальный код' });
    }

    const brandId = parseInt(brandIdMatch[1], 10);

    // Проверка существования бренда
    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    // Проверка, не состоит ли пользователь уже в бренде
    const existingMember = await BrandMember.findOne({
      where: {
        userId,
        brandId
      }
    });

    if (existingMember) {
      return res.status(400).json({ message: 'Вы уже являетесь участником этого бренда' });
    }

    // Определение роли из реферального кода
    // В реальном приложении это будет извлекаться из БД
    const role = 'member'; // По умолчанию обычный участник

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Создание записи о членстве пользователя в бренде
      await BrandMember.create({
        userId,
        brandId,
        role,
        joinedAt: new Date()
      }, { transaction: t });

      // Увеличение счетчика участников бренда
      await brand.increment('membersCount', { by: 1, transaction: t });

      await t.commit();

      res.status(200).json({
        message: 'Вы успешно присоединились к бренду',
        brand
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при обработке реферальной ссылки:', error);
    res.status(500).json({ message: 'Ошибка сервера при обработке реферальной ссылки' });
  }
};

// Проверка статуса заявки на вступление в бренд
exports.checkRequestStatus = async (req, res) => {
  try {
    const { brandId } = req.params;
    const userId = req.user.id;
    
    const request = await BrandInvite.findOne({
      where: { 
        userId,
        brandId,
        status: 'pending'
      }
    });
    
    res.json({ hasActiveRequest: !!request });
  } catch (error) {
    console.error('Ошибка при проверке статуса заявки:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
}; 