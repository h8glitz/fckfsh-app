const { Brand, BrandMember, BrandInvite, User, Transaction, sequelize } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');

// Создание директории для загрузки, если она не существует
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Вспомогательные функции
const createBrandResponse = async (brand, role = null) => {
  // Вычисляем реальное количество участников из базы данных
  const membersCount = await BrandMember.count({
    where: { brandId: brand.id }
  });
  
  return {
    id: brand.id,
    name: brand.name,
    description: brand.description,
    logo: brand.logo,
    creatorId: brand.creatorId,
    reputation: brand.reputation,
    profitability: brand.profitability,
    innovation: brand.innovation,
    level: brand.level,
    experience: brand.experience,
    membersCount,
    maxMembers: brand.maxMembers || 10,
    ...(role && { role })
  };
};

const validateBrandAccess = async (userId, brandId, requiredRoles = ['руководитель', 'admin']) => {
  return await BrandMember.findOne({
    where: { 
      userId, 
      brandId, 
      role: { [Op.in]: requiredRoles }
    }
  });
};

const handleFileUpload = (req, currentLogo) => {
  if (!req.file) return currentLogo;
  
  // Удаление старого логотипа
  if (currentLogo && currentLogo !== '/logos/default.png' && currentLogo.startsWith('/uploads/')) {
    const logoPath = path.join(__dirname, '..', currentLogo);
    if (fs.existsSync(logoPath)) {
      fs.unlinkSync(logoPath);
    }
  }
  return `/uploads/logos/${req.file.filename}`;
};

const calculateBrandLevel = (reputation, profitability, innovation, currentExperience, amount) => {
  const totalStats = reputation + profitability + innovation + amount;
  const newLevel = Math.floor(totalStats / 30) + 1;
  return { newLevel, experience: newLevel > Math.floor((totalStats - amount) / 30) + 1 ? 0 : currentExperience + amount };
};

const validRoles = ['member', 'дизайнер', 'менеджер', 'креативный директор', 'руководитель', 'admin'];

// Получение участников бренда
exports.getBrandMembers = async (req, res) => {
  try {
    const { id } = req.params;

    const members = await BrandMember.findAll({
      where: { brandId: id },
      include: [{
        model: User,
        attributes: ['id', 'username', 'avatar']
      }]
    });

    const formattedMembers = members.map(member => ({
      id: member.id,
      userId: member.userId,
      brandId: member.brandId,
      role: member.role,
      joinedAt: member.joinedAt,
      user: member.User ? {
        id: member.User.id,
        username: member.User.username,
        avatar: member.User.avatar
      } : null
    }));

    res.status(200).json(formattedMembers);
  } catch (error) {
    console.error('Ошибка при получении участников бренда:', error);
    res.status(500).json({ message: 'Ошибка при получении участников бренда' });
  }
};

// Создание нового бренда
exports.createBrand = async (req, res) => {
  const { name, description } = req.body;
  const userId = req.user.id;
  
  try {
    if (!name) {
      return res.status(400).json({ message: 'Название бренда обязательно' });
    }

    const logo = handleFileUpload(req, '/logos/default.png');

    // Проверка на существование бренда с таким именем
    const existingBrand = await Brand.findOne({ where: { name } });
    if (existingBrand) {
      return res.status(400).json({ message: 'Бренд с таким именем уже существует' });
    }

    const t = await sequelize.transaction();
    try {
      const brand = await Brand.create({
        name, description, logo, creatorId: userId,
        reputation: 0, profitability: 0, innovation: 0
      }, { transaction: t });

      await BrandMember.create({
        userId, brandId: brand.id, role: 'руководитель', joinedAt: new Date()
      }, { transaction: t });

      await t.commit();
      res.status(201).json({ message: 'Бренд успешно создан', brand: createBrandResponse(brand) });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при создании бренда:', error);
    
    // Обработка ошибки уникальности имени бренда
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: `Бренд с именем "${name}" уже существует` });
    }
    
    res.status(500).json({ message: 'Ошибка сервера при создании бренда' });
  }
};

// Получение всех брендов
exports.getAllBrands = async (req, res) => {
  try {
    const brands = await Brand.findAll({
      include: [{ model: User, attributes: ['id', 'username', 'avatar'], through: { attributes: [] } }]
    });
    console.log(`[getAllBrands] Найдено брендов: ${brands.length}`);
    const response = await Promise.all(brands.map(brand => createBrandResponse(brand)));
    console.log(`[getAllBrands] Ответ:`, JSON.stringify(response, null, 2));
    res.status(200).json(response);
  } catch (error) {
    console.error('Ошибка при получении брендов:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении брендов' });
  }
};

// Получение бренда по ID
exports.getBrandById = async (req, res) => {
  try {
    const brand = await Brand.findByPk(req.params.id, {
      include: [{ model: BrandMember, include: [{ model: User, attributes: ['id', 'username', 'avatar'] }] }]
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
    const { name, description, reputation, profitability, innovation } = req.body;
    const brand = await Brand.findByPk(req.params.id);
    
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    const member = await validateBrandAccess(req.user.id, req.params.id);
    if (!member) {
      return res.status(403).json({ message: 'У вас нет прав для обновления этого бренда' });
    }

    const updateData = { 
      ...(name && { name }), 
      ...(description && { description }),
      ...(reputation !== undefined && { reputation }),
      ...(profitability !== undefined && { profitability }),
      ...(innovation !== undefined && { innovation })
    };
    
    if (req.file) {
      updateData.logo = handleFileUpload(req, brand.logo);
    }

    await brand.update(updateData);
    res.status(200).json({ message: 'Бренд успешно обновлен', brand: createBrandResponse(brand) });
  } catch (error) {
    console.error('Ошибка при обновлении бренда:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении бренда' });
  }
};

// Удаление бренда
exports.deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findByPk(req.params.id);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    if (brand.creatorId !== req.user.id) {
      return res.status(403).json({ message: 'У вас нет прав для удаления этого бренда' });
    }

    const t = await sequelize.transaction();
    try {
      // Удаление логотипа
      if (brand.logo && brand.logo !== '/logos/default.png' && brand.logo.startsWith('/uploads/')) {
        const logoPath = path.join(__dirname, '..', brand.logo);
        if (fs.existsSync(logoPath)) fs.unlinkSync(logoPath);
      }

      await Promise.all([
        BrandMember.destroy({ where: { brandId: req.params.id }, transaction: t }),
        BrandInvite.destroy({ where: { brandId: req.params.id }, transaction: t })
      ]);
      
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
    const brandMembers = await BrandMember.findAll({
      where: { userId: req.user.id },
      include: [{ model: Brand, attributes: ['id', 'name', 'description', 'logo', 'creatorId', 'level', 'experience', 'reputation', 'profitability', 'innovation'] }]
    });

    const brands = await Promise.all(brandMembers.map(member => createBrandResponse(member.Brand, member.role)));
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

    if (!role || !validRoles.includes(role)) {
      return res.status(400).json({ message: 'Необходимо указать корректную роль' });
    }

    const member = await BrandMember.findByPk(memberId, {
      include: [{ model: Brand }]
    });

    if (!member) {
      return res.status(404).json({ message: 'Участник не найден' });
    }

    const requester = await validateBrandAccess(userId, member.brandId);
    if (!requester) {
      return res.status(403).json({ message: 'У вас нет прав для изменения ролей участников' });
    }

    if (member.role === 'руководитель' && userId !== member.userId) {
      return res.status(400).json({ message: 'Вы не можете изменить роль руководителя' });
    }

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
    console.error('Ошибка при изменении роли участника:', error);
    res.status(500).json({ message: 'Ошибка сервера при изменении роли участника' });
  }
};

// Удаление участника бренда
exports.removeMember = async (req, res) => {
  try {
    const { memberId } = req.params;
    const userId = req.user.id;

    const member = await BrandMember.findByPk(memberId, {
      include: [
        { model: Brand, attributes: ['id', 'creatorId'] },
        { model: User, attributes: ['id', 'username'] }
      ]
    });

    if (!member) {
      return res.status(404).json({ message: 'Участник не найден' });
    }

    const requesterMember = await validateBrandAccess(userId, member.brandId);
    if (!requesterMember) {
      return res.status(403).json({ message: 'У вас нет прав для удаления участника' });
    }

    if (member.Brand.creatorId === member.userId) {
      return res.status(403).json({ message: 'Невозможно удалить создателя бренда' });
    }

    // Удаляем участника (membersCount будет пересчитан автоматически при следующем запросе)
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

// Получение статистики бренда
exports.getBrandStats = async (req, res) => {
  try {
    const brand = await Brand.findByPk(req.params.brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    // Вычисляем реальное количество участников из базы данных
    const totalMembers = await BrandMember.count({
      where: { brandId: brand.id }
    });

    res.status(200).json({
      reputation: brand.reputation, 
      profitability: brand.profitability, 
      innovation: brand.innovation,
      level: brand.level, 
      experience: brand.experience, 
      totalMembers
    });
  } catch (error) {
    console.error('Ошибка при получении статистики бренда:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении статистики бренда' });
  }
};

// Приглашение пользователя в бренд
exports.inviteUser = async (req, res) => {
  try {
    const { brandId, userId, role } = req.body;

    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    const inviter = await validateBrandAccess(req.user.id, brandId);
    if (!inviter) {
      return res.status(403).json({ message: 'У вас нет прав для отправки приглашений' });
    }

    const [user, existingMember, existingInvite] = await Promise.all([
      User.findByPk(userId),
      BrandMember.findOne({ where: { userId, brandId } }),
      BrandInvite.findOne({ where: { userId, brandId, status: 'pending' } })
    ]);

    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    if (existingMember) {
      return res.status(400).json({ message: 'Пользователь уже является участником бренда' });
    }

    if (existingInvite) {
      return res.status(400).json({ message: 'Приглашение уже отправлено пользователю' });
    }

    const invite = await BrandInvite.create({
      brandId,
      userId,
      inviterId: req.user.id,
      role: role || 'member',
      status: 'pending',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    res.status(201).json({ message: 'Приглашение успешно отправлено', invite });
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

    const invite = await BrandInvite.findByPk(inviteId, { include: [{ model: Brand }] });
    if (!invite) {
      return res.status(404).json({ message: 'Приглашение не найдено' });
    }

    if (invite.userId !== userId) {
      return res.status(403).json({ message: 'Это приглашение адресовано другому пользователю' });
    }

    if (invite.status !== 'pending') {
      return res.status(400).json({ message: 'Приглашение уже обработано' });
    }

    if (new Date() > invite.expiresAt) {
      await invite.update({ status: 'expired' });
      return res.status(400).json({ message: 'Срок действия приглашения истек' });
    }

    const t = await sequelize.transaction();
    try {
      // Создаем участника и обновляем статус приглашения
      await Promise.all([
        BrandMember.create({
          userId,
          brandId: invite.brandId,
          role: invite.role,
          joinedAt: new Date()
        }, { transaction: t }),
        invite.update({ status: 'accepted' }, { transaction: t })
      ]);

      await t.commit();
      res.status(200).json({ message: 'Приглашение принято', brand: invite.Brand });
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

    const invite = await BrandInvite.findByPk(inviteId);
    if (!invite) {
      return res.status(404).json({ message: 'Приглашение не найдено' });
    }

    if (invite.userId !== userId) {
      return res.status(403).json({ message: 'Это приглашение адресовано другому пользователю' });
    }

    if (invite.status !== 'pending') {
      return res.status(400).json({ message: 'Приглашение уже обработано' });
    }

    await invite.update({ status: 'rejected' });
    res.status(200).json({ message: 'Приглашение отклонено' });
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
    const member = await validateBrandAccess(userId, invite.brandId, ['руководитель', 'admin']);
    
    if (!member) {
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
    const member = await validateBrandAccess(userId, invite.brandId, ['руководитель', 'admin']);
    
    if (!member) {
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

// Отправка заявки на вступление в бренд
exports.joinBrandRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { brandId } = req.body;

    const [brand, existingMember, existingInvite, brandOwner] = await Promise.all([
      Brand.findByPk(brandId),
      BrandMember.findOne({ where: { userId, brandId } }),
      BrandInvite.findOne({ where: { userId, brandId, status: 'pending' } }),
      BrandMember.findOne({ where: { brandId, role: 'руководитель' } })
    ]);

    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    if (existingMember) {
      return res.status(400).json({ message: 'Вы уже являетесь участником этого бренда' });
    }

    if (existingInvite) {
      return res.status(400).json({ message: 'Заявка уже отправлена' });
    }

    if (!brandOwner) {
      return res.status(400).json({ message: 'У бренда нет владельца' });
    }

    const invite = await BrandInvite.create({
      brandId,
      userId,
      inviterId: userId,
      status: 'pending',
      message: 'Заявка на вступление в бренд',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    res.status(201).json({ message: 'Заявка на вступление успешно отправлена', invite });
  } catch (error) {
    console.error('Ошибка при отправке заявки на вступление:', error);
    res.status(500).json({ message: 'Ошибка сервера при отправке заявки' });
  }
};

// Получение всех заявок для бренда
exports.getBrandInvites = async (req, res) => {
  try {
    const { brandId } = req.params;

    const member = await validateBrandAccess(req.user.id, brandId);
    if (!member) {
      return res.status(403).json({ message: 'У вас нет прав для просмотра заявок' });
    }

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
      ],
      order: [['createdAt', 'DESC']]
    });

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

// Проверка статуса заявки на вступление в бренд
exports.checkRequestStatus = async (req, res) => {
  try {
    const request = await BrandInvite.findOne({
      where: { userId: req.user.id, brandId: req.params.brandId, status: 'pending' }
    });
    res.json({ hasActiveRequest: !!request });
  } catch (error) {
    console.error('Ошибка при проверке статуса заявки:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};