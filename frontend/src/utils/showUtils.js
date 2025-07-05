/**
 * Утилиты для работы с показами
 */

/**
 * Переводит описание показа (сезон и город)
 * @param {string} description - Описание показа (например, "Весна-лето Милан 2025")
 * @param {Function} t - Функция перевода из useTranslation
 * @returns {string} - Переведенное описание
 */
export const translateShowDescription = (description, t) => {
  if (!description || !t) return description || "";
  
  // Проверяем, содержит ли описание "Весна-лето" и город
  if (description.includes("Весна-лето")) {
    const year = description.match(/\d{4}/)?.[0] || "";
    let city = "";
    
    if (description.includes("Милан")) {
      city = t("show.cities.milan");
    } else if (description.includes("Париж")) {
      city = t("show.cities.paris");
    }
    
    return `${t("show.seasons.springSummer")} ${city} ${year}`;
  }
  
  return description;
}; 