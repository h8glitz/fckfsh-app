const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Создание директорий для загрузки, если они не существуют (для обратной совместимости)
const createUploadDirectories = () => {
  const directories = [
    'uploads',
    'uploads/avatars',
    'uploads/logos',
    'uploads/items',
    'uploads/items/images',
    'uploads/items/models',
    'uploads/news',
  ];

  directories.forEach((dir) => {
    const dirPath = path.join(__dirname, '..', dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  });
};

// Создание директорий при запуске
createUploadDirectories();

// UPDATED: Use memory storage for S3 uploads (no temp files)
const storage = multer.memoryStorage();

// Фильтр файлов
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'model3d') {
    // Разрешенные форматы для 3D моделей
    const allowedExtensions = ['.gltf', '.glb', '.obj', '.fbx'];
    const fileExtension = path.extname(file.originalname).toLowerCase();

    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(
        new Error('Неподдерживаемый формат 3D модели. Разрешены только .gltf, .glb, .obj, .fbx'),
        false
      );
    }
  } else {
    // Разрешенные форматы для изображений
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const fileExtension = path.extname(file.originalname).toLowerCase();

    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          'Неподдерживаемый формат изображения. Разрешены только .jpg, .jpeg, .png, .gif, .webp, .svg'
        ),
        false
      );
    }
  }
};

// Создание middleware для загрузки файлов
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 МБ (updated for S3 migration)
  },
});

module.exports = upload;
