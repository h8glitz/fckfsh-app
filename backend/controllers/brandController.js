const { Brand, BrandMember, BrandInvite, User, Transaction, sequelize } = require('../models');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

// Создание директории для загрузки, если она не существует
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Вспомогательные функции
const createBrandResponse = (brand, role = null) => ({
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
  membersCount: brand.membersCount,
  ...(role && { role })
});

const validateBrandAccess = async (userId, brandId, requiredRoles = ['руководитель', 'admin']) => {
  return await BrandMember.findOne({
    where: { userId, brandId, role: requiredRoles }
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
const validStatTypes = ['reputation', 'profitability', 'innovation'];

// Создание нового бренда
exports.createBrand = async (req, res) => {
  try {
    const { name, description } = req.body;
    const userId = req.user.id;

    if (!name) {
      return res.status(400).json({ message: 'Название бренда обязательно' });
    }

    let logo = '/logos/default.png';

    if (req.file) {
      const { path: tempPath, filename } = req.file;
      const outputFilename = `${path.parse(filename).name}.webp`;
      const outputPath = path.join(__dirname, '..', 'uploads', 'logos', outputFilename);
      
      await sharp(tempPath)
        .webp({ quality: 80 })
        .toFile(outputPath);

      fs.unlinkSync(tempPath); // Удаляем временный файл

      logo = `/uploads/logos/${outputFilename}`;
    }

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
    res.status(500).json({ message: 'Ошибка сервера при создании бренда' });
  }
};

// Получение всех брендов
exports.getAllBrands = async (req, res) => {
  try {
    const brands = await Brand.findAll({
      include: [{ model: User, attributes: ['id', 'username', 'avatar'], through: { attributes: [] } }]
    });

    if (req.user) {
      const userBrands = await BrandMember.findAll({ where: { userId: req.user.id } });
      const userBrandIds = userBrands.map(b => b.brandId);
      const brandsWithMembership = brands.map(brand => ({
        ...createBrandResponse(brand),
        isMember: userBrandIds.includes(brand.id)
      }));
      return res.status(200).json(brandsWithMembership);
    }

    res.status(200).json(brands.map(brand => createBrandResponse(brand)));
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
      include: [{ model: Brand, attributes: ['id', 'name', 'description', 'logo', 'creatorId', 'membersCount', 'level'] }]
    });

    const brands = brandMembers.map(member => createBrandResponse(member.Brand, member.role));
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

    await Promise.all([
      Brand.decrement('membersCount', { by: 1, where: { id: member.brandId } }),
      member.destroy()
    ]);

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

    if (!validStatTypes.includes(statType)) {
      return res.status(400).json({ message: 'Неверный тип характеристики' });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Некорректное значение для повышения' });
    }

    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    const member = await validateBrandAccess(req.user.id, brandId);
    if (!member) {
      return res.status(403).json({ message: 'У вас нет прав для улучшения бренда' });
    }

    const updateData = { [statType]: brand[statType] + amount };
    const { newLevel, experience } = calculateBrandLevel(
      brand.reputation, 
      brand.profitability, 
      brand.innovation, 
      brand.experience, 
      amount
    );
    
    updateData.level = newLevel;
    updateData.experience = experience;

    await brand.update(updateData);
    res.status(200).json({
      message: `Характеристика ${statType} успешно улучшена`,
      brand: createBrandResponse(brand)
    });
  } catch (error) {
    console.error('Ошибка при улучшении характеристики:', error);
    res.status(500).json({ message: 'Ошибка сервера при улучшении характеристики' });
  }
};

// Получение статистики бренда
exports.getBrandStats = async (req, res) => {
  try {
    const brand = await Brand.findByPk(req.params.brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    res.status(200).json({
      reputation: brand.reputation, profitability: brand.profitability, innovation: brand.innovation,
      level: brand.level, experience: brand.experience, totalMembers: brand.membersCount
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
      await Promise.all([
        BrandMember.create({
          userId,
          brandId: invite.brandId,
          role: invite.role,
          joinedAt: new Date()
        }, { transaction: t }),
        invite.update({ status: 'accepted' }, { transaction: t }),
        invite.Brand.increment('membersCount', { by: 1, transaction: t })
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

// Выход пользователя из бренда
exports.leaveBrand = async (req, res) => {
  try {
    const { brandId } = req.params;
    const userId = req.user.id;

    const member = await BrandMember.findOne({
      where: { userId, brandId },
      include: [{ model: Brand }]
    });

    if (!member) {
      return res.status(404).json({ message: 'Вы не являетесь участником этого бренда' });
    }

    if (member.role === 'руководитель') {
      return res.status(400).json({ message: 'Создатель не может покинуть бренд. Сначала передайте права управления или удалите бренд.' });
    }

    const t = await sequelize.transaction();
    try {
      await Promise.all([
        member.destroy({ transaction: t }),
        member.Brand.decrement('membersCount', { by: 1, transaction: t })
      ]);

      await t.commit();
      res.status(200).json({ message: 'Вы успешно покинули бренд' });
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

// Генерация реферальной ссылки для приглашения в бренд
exports.generateReferralLink = async (req, res) => {
  try {
    const { brandId } = req.params;
    const { role = 'member' } = req.body;

    const [brand, member] = await Promise.all([
      Brand.findByPk(brandId),
      validateBrandAccess(req.user.id, brandId)
    ]);

    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    if (!member) {
      return res.status(403).json({ message: 'У вас нет прав для создания приглашений' });
    }

    const referralCode = `${brandId}-${req.user.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const referralLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/join-brand/${referralCode}`;

    res.status(200).json({ referralCode, referralLink, brandId, role });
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

    const brandIdMatch = referralCode.match(/^(\d+)-/);
    if (!brandIdMatch) {
      return res.status(400).json({ message: 'Некорректный реферальный код' });
    }

    const brandId = parseInt(brandIdMatch[1], 10);

    const [brand, existingMember] = await Promise.all([
      Brand.findByPk(brandId),
      BrandMember.findOne({ where: { userId, brandId } })
    ]);

    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    if (existingMember) {
      return res.status(400).json({ message: 'Вы уже являетесь участником этого бренда' });
    }

    const t = await sequelize.transaction();
    try {
      await Promise.all([
        BrandMember.create({
          userId,
          brandId,
          role: 'member',
          joinedAt: new Date()
        }, { transaction: t }),
        brand.increment('membersCount', { by: 1, transaction: t })
      ]);

      await t.commit();
      res.status(200).json({
        message: 'Вы успешно присоединились к бренду',
        brand: createBrandResponse(brand)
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
    const request = await BrandInvite.findOne({
      where: { userId: req.user.id, brandId: req.params.brandId, status: 'pending' }
    });
    res.json({ hasActiveRequest: !!request });
  } catch (error) {
    console.error('Ошибка при проверке статуса заявки:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};