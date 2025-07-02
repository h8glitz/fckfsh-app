const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Создание директорий для загрузки, если они не существуют
const createUploadDirectories = () => {
  const directories = [
    'uploads',
    'uploads/avatars',
    'uploads/logos',
    'uploads/items',
    'uploads/items/images',
    'uploads/items/models',
    'uploads/news'
  ];
  
  directories.forEach(dir => {
    const dirPath = path.join(__dirname, '..', dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  });
};

// Создание директорий при запуске
createUploadDirectories();

// Конфигурация хранилища
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadDir = 'uploads';
    
    // Определение директории в зависимости от типа файла
    if (file.fieldname === 'avatar') {
      uploadDir = 'uploads/avatars';
    } else if (file.fieldname === 'logo') {
      uploadDir = 'uploads/logos';
    } else if (file.fieldname === 'image') {
      if (req.baseUrl.includes('news')) {
        uploadDir = 'uploads/news';
      } else {
        uploadDir = 'uploads/items/images';
      }
    } else if (file.fieldname === 'model3d') {
      uploadDir = 'uploads/items/models';
    }
    
    cb(null, path.join(__dirname, '..', uploadDir));
  },
  filename: (req, file, cb) => {
    // Генерация уникального имени файла
    const uniqueSuffix = crypto.randomBytes(16).toString('hex');
    const fileExtension = path.extname(file.originalname);
    cb(null, `${Date.now()}-${uniqueSuffix}${fileExtension}`);
  }
});

// Фильтр файлов
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'model3d') {
    // Разрешенные форматы для 3D моделей
    const allowedExtensions = ['.gltf', '.glb', '.obj', '.fbx'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Неподдерживаемый формат 3D модели. Разрешены только .gltf, .glb, .obj, .fbx'), false);
    }
  } else {
    // Разрешенные форматы для изображений
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Неподдерживаемый формат изображения. Разрешены только .jpg, .jpeg, .png, .gif, .webp, .svg'), false);
    }
  }
};

// Создание middleware для загрузки файлов
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 МБ
  }
});

module.exports = upload; 