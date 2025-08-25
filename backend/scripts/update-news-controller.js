const fs = require('fs');
const path = require('path');

// Скрипт для обновления newsController.js с новой системой ошибок
const controllerPath = path.join(__dirname, '../controllers/newsController.js');

// Читаем файл
let content = fs.readFileSync(controllerPath, 'utf8');

// Массив замен для обновления всех методов
const replacements = [
  // Добавляем next параметр ко всем экспортируемым функциям
  {
    from: /exports\.(\w+) = async \(req, res\) => {/g,
    to: 'exports.$1 = async (req, res, next) => {'
  },
  
  // Заменяем все res.status(404).json на ApiError.notFound
  {
    from: /return res\.status\(404\)\.json\(\{ message: '([^']+)' \}\);/g,
    to: 'return next(ApiError.notFound(\'$1\'));'
  },
  
  // Заменяем все res.status(403).json на ApiError.forbidden
  {
    from: /return res\.status\(403\)\.json\(\{ message: '([^']+)' \}\);/g,
    to: 'return next(ApiError.forbidden(\'$1\'));'
  },
  
  // Заменяем все res.status(400).json на ApiError.badRequest
  {
    from: /return res\.status\(400\)\.json\(\{ message: '([^']+)' \}\);/g,
    to: 'return next(ApiError.badRequest(\'$1\'));'
  },
  
  // Заменяем все res.status(500).json в catch блоках
  {
    from: /res\.status\(500\)\.json\(\{ message: '([^']+)' \}\);/g,
    to: 'return next(ApiError.internal(\'$1\'));'
  },
  
  // Заменяем простые успешные ответы
  {
    from: /res\.status\((\d+)\)\.json\(\{\s*message: '([^']+)'\s*\}\);/g,
    to: 'return success(res, null, \'$2\', $1);'
  },
  
  // Заменяем ответы с данными
  {
    from: /res\.status\((\d+)\)\.json\(([^;]+)\);/g,
    to: 'return success(res, $2, \'Операция выполнена успешно\', $1);'
  }
];

// Применяем все замены
replacements.forEach(replacement => {
  content = content.replace(replacement.from, replacement.to);
});

// Записываем обновленный файл
fs.writeFileSync(controllerPath, content, 'utf8');

console.log('newsController.js успешно обновлен с новой системой ошибок!');