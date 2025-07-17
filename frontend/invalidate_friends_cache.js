// Скрипт для принудительной очистки кэша друзей
// Выполните этот код в консоли браузера на странице приложения

console.log('Очистка кэша друзей...');

// Очищаем localStorage
if (localStorage.getItem('friends')) {
  localStorage.removeItem('friends');
  console.log('Удален кэш friends из localStorage');
}

// Очищаем все ключи, связанные с друзьями
Object.keys(localStorage).forEach(key => {
  if (key.includes('friend') || key.includes('referral')) {
    localStorage.removeItem(key);
    console.log(`Удален ключ: ${key}`);
  }
});

// Очищаем sessionStorage
Object.keys(sessionStorage).forEach(key => {
  if (key.includes('friend') || key.includes('referral')) {
    sessionStorage.removeItem(key);
    console.log(`Удален ключ из sessionStorage: ${key}`);
  }
});

console.log('Кэш очищен. Перезагрузите страницу.');

// Автоматическая перезагрузка через 2 секунды
setTimeout(() => {
  window.location.reload();
}, 2000);