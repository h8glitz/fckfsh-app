import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { adminService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ShopManagement from './AdminComponents/ShopManagement';

const AdminPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(user?.role === 'editor' ? 'news' : 'users');
  
  // Определяем доступные вкладки в зависимости от роли
  const availableTabs = {
    admin: ['users', 'items', 'shop', 'news'],
    moderator: ['items'],
    editor: ['news']
  };
  
  const currentTabs = availableTabs[user?.role] || [];
  
  // Если текущая активная вкладка не доступна для роли, переключаем на первую доступную
  useEffect(() => {
    if (!currentTabs.includes(activeTab) && currentTabs.length > 0) {
      setActiveTab(currentTabs[0]);
    }
  }, [user?.role]);
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pendingNews, setPendingNews] = useState([]);
  const [approvedNews, setApprovedNews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Состояния для пагинации и поиска
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTimeout, setSearchTimeout] = useState(null);
  
  // Состояния для модального окна выдачи предмета
  const [showGiveItemModal, setShowGiveItemModal] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [usernameToGive, setUsernameToGive] = useState('');
  const [quantityToGive, setQuantityToGive] = useState(1);
  const [giveItemStatus, setGiveItemStatus] = useState({ message: '', isError: false });
  
  // Состояния для управления пользователями
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [userAction, setUserAction] = useState(''); // 'edit', 'ban', 'delete'
  const [banReason, setBanReason] = useState('');
  const [banDuration, setBanDuration] = useState(24); // часы
  
  // Состояния для создания новой вещи
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    type: 'clothing',
    slot: 'head', // По умолчанию головной убор
    rarity: 'common',
    price: '',
    shopPriceType: 'coins',
    isAvailableInShop: true,
    isLimited: false,
    totalAvailable: ''
  });
  
  // Состояния для создания новой новости
  const [newNews, setNewNews] = useState({
    title: '',
    content: '',
    brandId: '',
    publicationDate: new Date().toISOString().split('T')[0]
  });
  
  // Состояния для редактирования новости
  const [editingNews, setEditingNews] = useState(null);
  const [showEditNewsForm, setShowEditNewsForm] = useState(false);
  
  // Состояние для редактирования новости на модерации
  const [editingPendingNews, setEditingPendingNews] = useState(null);
  const [showEditPendingNewsForm, setShowEditPendingNewsForm] = useState(false);
  
  const [newsImage, setNewsImage] = useState(null);
  const [newsPreviewImage, setNewsPreviewImage] = useState(null);
  const [showNewNewsForm, setShowNewNewsForm] = useState(false);
  
  const [itemImage, setItemImage] = useState(null);
  const [model3d, setModel3d] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [showNewItemForm, setShowNewItemForm] = useState(false);

  // Обработчик переключения вкладок
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchQuery(''); // Сбрасываем поиск при переключении вкладки
    setCurrentPage(1); // Сбрасываем страницу на первую
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'items') {
      fetchItems();
    } else if (activeTab === 'news') {
      fetchPendingNews();
      fetchApprovedNews();
    }
  }, [activeTab, currentPage, itemsPerPage]);

  // Эффект для отложенного поиска с задержкой (debounce)
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    // Если поисковый запрос не пустой, запускаем таймер
    if (searchQuery.trim() !== '') {
      const timeout = setTimeout(() => {
        if (activeTab === 'users' || activeTab === 'items') {
          setCurrentPage(1); // Сбрасываем на первую страницу при новом поиске
          if (activeTab === 'users') {
            fetchUsers();
          } else if (activeTab === 'items') {
            fetchItems();
          }
        }
      }, 500); // Задержка в 500мс для предотвращения частых запросов
      
      setSearchTimeout(timeout);
    } else {
      // Если поисковый запрос пустой, сразу делаем запрос, чтобы показать все элементы
      if (activeTab === 'users') {
        fetchUsers();
      } else if (activeTab === 'items') {
        fetchItems();
      }
    }
    
    return () => {
      if (searchTimeout) clearTimeout(searchTimeout);
    };
  }, [searchQuery, activeTab]); // Зависимость от searchQuery и activeTab

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await adminService.getAllUsers(currentPage, itemsPerPage, searchQuery);
      setUsers(response.users || []);
      setTotalPages(response.totalPages || 1);
      setTotalItems(response.totalUsers || 0);
      setIsLoading(false);
    } catch (error) {
      console.error('Ошибка при загрузке пользователей:', error);
      setIsLoading(false);
      setUsers([]);
      setTotalPages(1);
      setTotalItems(0);
    }
  };

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const response = await adminService.getAllItems(currentPage, itemsPerPage, searchQuery);
      if (response.items && response.totalItems !== undefined) {
        setItems(response.items);
        setTotalPages(response.totalPages || 1);
        setTotalItems(response.totalItems || 0);
      } else {
        setItems(response);
        setTotalPages(1);
        setTotalItems(response.length || 0);
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Ошибка при загрузке предметов:', error);
      setIsLoading(false);
      setItems([]);
      setTotalPages(1);
      setTotalItems(0);
    }
  };

  const fetchBrands = async () => {
    try {
      // В реальном приложении здесь будет запрос к API
      // const response = await axios.get('/api/brands');
      // setBrands(response.data);
      
      // Заглушка для демонстрации
      setTimeout(() => {
        setBrands([
          { id: 1, name: 'FCKFSH' },
          { id: 2, name: 'Другой бренд' }
        ]);
      }, 500);
    } catch (error) {
      console.error('Ошибка при загрузке брендов:', error);
    }
  };
  
  // Загрузка новостей на модерацию
  const fetchPendingNews = async () => {
    if (activeTab !== 'news') return; // Загружаем только если на вкладке новостей
    
    setIsLoading(true);
    try {
      const response = await adminService.getNewsForModeration();
      setPendingNews(response.news || []);
      setIsLoading(false);
    } catch (error) {
      console.error('Ошибка при загрузке новостей на модерации:', error);
      setIsLoading(false);
      // Загрузка демо-данных при ошибке
      setPendingNews([
        { 
          id: 1, 
          title: 'Новая коллекция 2023', 
          content: 'Описание новой коллекции...',
          status: 'pending',
          createdAt: '2023-07-15T10:00:00Z'
        },
        { 
          id: 2, 
          title: 'Новость о моде', 
          content: 'Последние тренды...',
          status: 'pending',
          createdAt: '2023-07-16T14:30:00Z'
        }
      ]);
    }
  };
  
  // Загрузка опубликованных новостей
  const fetchApprovedNews = async () => {
    if (activeTab !== 'news') return;
    
    setIsLoading(true);
    try {
      const response = await adminService.getAllApprovedNews();
      setApprovedNews(response.news || []);
      setIsLoading(false);
    } catch (error) {
      console.error('Ошибка при загрузке опубликованных новостей:', error);
      setIsLoading(false);
      // Загрузка демо-данных при ошибке
      setApprovedNews([]);
    }
  };
  
  // Обработчик изменения полей формы новой вещи
  const handleNewItemChange = (e) => {
    const { name, value, type: inputType, checked } = e.target;
    
    let finalValue;
    if (inputType === 'checkbox') {
      finalValue = checked;
    } else if (name === 'price' || name === 'totalAvailable') {
      // Для числовых полей сохраняем строку, позволяя вводить пустую строку
      finalValue = value;
    } else if (name === 'name') {
      // Для названия убираем лишние пробелы по краям и ограничиваем длину
      finalValue = value.substring(0, 255);
    } else {
      finalValue = value;
    }
    
    setNewItem({
      ...newItem,
      [name]: finalValue
    });
  };
  
  // Обработчик загрузки изображения
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setItemImage(file);
      const previewUrl = URL.createObjectURL(file);
      setPreviewImage(previewUrl);
    }
  };
  
  // Обработчик загрузки 3D модели
  const handleModelChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setModel3d(file);
    }
  };
  
  // Функция для создания новой вещи
  const createItem = async (e) => {
    e.preventDefault();

    // Проверяем, не выполняется ли уже запрос
    if (isLoading) {
      return;
    }
    setIsLoading(true);
    
    // Валидация на frontend
    if (!newItem.name || newItem.name.trim().length === 0) {
      alert('Название предмета не может быть пустым');
      return;
    }
    
    if (newItem.name.trim().length > 255) {
      alert('Название предмета не может быть длиннее 255 символов');
      return;
    }
    
    try {
      // Создание объекта данных с файлами и преобразование числовых полей
      const itemData = {
        ...newItem,
        name: newItem.name.trim(), // Убираем лишние пробелы
        image: itemImage,
        model3d: model3d
      };
      
      // Отправка запроса через API
      const { item } = await adminService.createItem(itemData);
      
      // Добавляем новый предмет в список без повторного GET-запроса
      setItems(prevItems => [item, ...prevItems]);
      
      // Сброс формы
      setNewItem({
        name: '',
        description: '',
        type: 'clothing',
        slot: 'head',
        rarity: 'common',
        price: '',
        shopPriceType: 'coins',
        isAvailableInShop: true,
        isLimited: false,
        totalAvailable: ''
      });
      
      setItemImage(null);
      setModel3d(null);
      setPreviewImage(null);
      setShowNewItemForm(false);
      
      alert('Предмет успешно создан!');
    } catch (error) {
      console.error('Ошибка при создании предмета:', error);
      
      // Более детальная обработка ошибок
      let errorMessage = 'Ошибка при создании предмета';
      if (error.message) {
        errorMessage += ': ' + error.message;
      }
      
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Функция для удаления предмета
  const deleteItem = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить этот предмет?')) {
      setIsLoading(true);
      try {
        // Удаление через API
        await adminService.deleteItem(id);
        
        // Обновление списка предметов
        fetchItems();
        
        alert('Предмет успешно удален!');
      } catch (error) {
        console.error('Ошибка при удалении предмета:', error);
        setIsLoading(false);
        alert('Ошибка при удалении предмета: ' + error.message);
      }
    }
  };

  // Обработчик изменения полей формы новости
  const handleNewNewsChange = (e) => {
    const { name, value } = e.target;
    setNewNews({
      ...newNews,
      [name]: value
    });
  };
  
  // Обработчик загрузки изображения новости
  const handleNewsImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewsImage(file);
      const previewUrl = URL.createObjectURL(file);
      setNewsPreviewImage(previewUrl);
    }
  };
  
  // Функция для создания новой новости
  const createNews = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Создание объекта данных с файлом изображения
      const newsData = {
        ...newNews,
        image: newsImage
      };
      
      // Отправка запроса через API
      await adminService.createNews(newsData);
      
      // Сброс формы
      setNewNews({
        title: '',
        content: '',
        brandId: '',
        publicationDate: new Date().toISOString().split('T')[0]
      });
      
      setNewsImage(null);
      setNewsPreviewImage(null);
      setShowNewNewsForm(false);
      
      alert('Новость успешно создана!');
      
      // Обновление списка новостей на модерации
      fetchPendingNews();
      
    } catch (error) {
      console.error('Ошибка при создании новости:', error);
      setIsLoading(false);
      alert('Ошибка при создании новости: ' + error.message);
    }
  };
  
  // Функция для начала редактирования новости на модерации
  const startEditingPendingNews = (news) => {
    setEditingPendingNews({
      id: news.id,
      title: news.title,
      content: news.content,
      brandId: news.brandId || '',
      image: news.image
    });
    setShowEditPendingNewsForm(true);
    
    // Сбрасываем предыдущее изображение
    setNewsImage(null);
    setNewsPreviewImage(null);
  };
  
  // Обработчик изменения полей формы редактирования новости на модерации
  const handleEditPendingNewsChange = (e) => {
    const { name, value } = e.target;
    setEditingPendingNews({
      ...editingPendingNews,
      [name]: value
    });
  };
  
  // Функция для сохранения отредактированной новости на модерации
  const saveEditedPendingNews = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Создание объекта данных
      const newsData = {
        ...editingPendingNews
      };
      
      if (newsImage) {
        newsData.image = newsImage;
      }
      
      // Отправка запроса через API
      await adminService.updateNewsNoApprove(editingPendingNews.id, newsData);
      
      // Обновление списка новостей на модерации
      fetchPendingNews();
      
      // Сброс формы
      setEditingPendingNews(null);
      setNewsImage(null);
      setNewsPreviewImage(null);
      setShowEditPendingNewsForm(false);
      
      alert('Новость на модерации успешно отредактирована!');
      setIsLoading(false);
    } catch (error) {
      console.error('Ошибка при редактировании новости на модерации:', error);
      setIsLoading(false);
      alert('Ошибка при редактировании новости: ' + error.message);
    }
  };
  
  // Функция для одобрения новости с предварительным редактированием
  const approveNewsWithEdit = async (id) => {
    if (window.confirm('Вы уверены, что хотите одобрить эту новость с внесенными изменениями?')) {
      setIsLoading(true);
      try {
        // Создание объекта данных
        const newsData = {
          ...editingPendingNews
        };
        
        if (newsImage) {
          newsData.image = newsImage;
        }
        
        // Обновляем новость на модерации перед одобрением
        await adminService.updateNewsNoApprove(id, newsData);
        
        // Затем одобряем новость
        await adminService.approveNews(id, 'general');
        
        // Обновление списка новостей на модерации
        fetchPendingNews();
        // Обновляем также список опубликованных новостей
        fetchApprovedNews();
        
        // Сбрасываем состояние редактирования
        setEditingPendingNews(null);
        setShowEditPendingNewsForm(false);
        setNewsImage(null);
        setNewsPreviewImage(null);
        
        alert('Новость успешно отредактирована, одобрена и опубликована!');
        setIsLoading(false);
      } catch (error) {
        console.error('Ошибка при одобрении новости:', error);
        setIsLoading(false);
        alert('Ошибка при одобрении новости: ' + error.message);
      }
    }
  };
  
  // Функции для модерации новостей
  const approveNews = async (id) => {
    if (window.confirm('Вы уверены, что хотите одобрить эту новость?')) {
      setIsLoading(true);
      try {
        await adminService.approveNews(id, 'general'); // Используем общую категорию по умолчанию
        
        // Обновление списка новостей на модерации
        fetchPendingNews();
        
        alert('Новость успешно одобрена и опубликована!');
      } catch (error) {
        console.error('Ошибка при одобрении новости:', error);
        setIsLoading(false);
        alert('Ошибка при одобрении новости: ' + error.message);
      }
    }
  };
  
  const rejectNews = async (id) => {
    const reason = prompt('Укажите причину отклонения новости:');
    if (reason) {
      setIsLoading(true);
      try {
        await adminService.rejectNews(id, reason);
        
        // Обновление списка новостей на модерации
        fetchPendingNews();
        
        alert('Новость отклонена!');
      } catch (error) {
        console.error('Ошибка при отклонении новости:', error);
        setIsLoading(false);
        alert('Ошибка при отклонении новости: ' + error.message);
      }
    }
  };

  // Функция для начала редактирования новости
  const startEditingNews = (news) => {
    setEditingNews({
      id: news.id,
      title: news.title,
      content: news.content,
      brandId: news.brandId || '',
    });
    setShowEditNewsForm(true);
  };
  
  // Обработчик изменения полей формы редактирования новости
  const handleEditNewsChange = (e) => {
    const { name, value } = e.target;
    setEditingNews({
      ...editingNews,
      [name]: value
    });
  };
  
  // Обработчик загрузки изображения для редактируемой новости
  const handleEditNewsImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewsImage(file);
      const previewUrl = URL.createObjectURL(file);
      setNewsPreviewImage(previewUrl);
    }
  };
  
  // Функция для сохранения отредактированной новости
  const saveEditedNews = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Создание объекта данных
      const newsData = {
        ...editingNews
      };
      
      if (newsImage) {
        newsData.image = newsImage;
      }
      
      // Отправка запроса через API
      await adminService.updateNews(editingNews.id, newsData);
      
      // Обновление списка новостей
      fetchApprovedNews();
      
      // Сброс формы
      setEditingNews(null);
      setNewsImage(null);
      setNewsPreviewImage(null);
      setShowEditNewsForm(false);
      
      alert('Новость успешно обновлена!');
    } catch (error) {
      console.error('Ошибка при обновлении новости:', error);
      setIsLoading(false);
      alert('Ошибка при обновлении новости: ' + error.message);
    }
  };
  
  // Функция для удаления новости
  const deleteNews = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить эту новость?')) {
      setIsLoading(true);
      try {
        // Удаление через API
        await adminService.deleteNews(id);
        
        // Обновление списка новостей
        fetchApprovedNews();
        
        alert('Новость успешно удалена!');
      } catch (error) {
        console.error('Ошибка при удалении новости:', error);
        setIsLoading(false);
        alert('Ошибка при удалении новости: ' + error.message);
      }
    }
  };

  // Функция для открытия модального окна выдачи предмета
  const openGiveItemModal = (itemId) => {
    setSelectedItemId(itemId);
    setUsernameToGive('');
    setQuantityToGive(1);
    setGiveItemStatus({ message: '', isError: false });
    setShowGiveItemModal(true);
  };

  // Функция для выдачи предмета пользователю
  const handleGiveItemToUser = async (e) => {
    e.preventDefault();
    
    if (!selectedItemId || !usernameToGive || quantityToGive < 1) {
      setGiveItemStatus({
        message: 'Пожалуйста, заполните все поля корректно',
        isError: true
      });
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await adminService.giveItemToUser(
        selectedItemId,
        usernameToGive,
        quantityToGive
      );
      
      setGiveItemStatus({
        message: `Предмет успешно выдан пользователю ${usernameToGive}`,
        isError: false
      });
      
      setTimeout(() => {
        setShowGiveItemModal(false);
      }, 1500);
      
    } catch (error) {
      console.error('Ошибка при выдаче предмета пользователю:', error);
      setGiveItemStatus({
        message: error.message || 'Ошибка при выдаче предмета',
        isError: true
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Функции для управления пользователями
  const openUserModal = (user, action) => {
    setSelectedUser(user);
    setUserAction(action);
    setShowUserModal(true);
    setBanReason('');
    setBanDuration(24);
  };

  const handleUserAction = async () => {
    if (!selectedUser) return;
    
    setIsLoading(true);
    try {
      switch (userAction) {
        case 'ban':
          await adminService.banUser(selectedUser.id, banReason, banDuration);
          alert(`Пользователь ${selectedUser.username} заблокирован`);
          break;
        case 'unban':
          await adminService.unbanUser(selectedUser.id);
          alert(`Пользователь ${selectedUser.username} разблокирован`);
          break;
        case 'delete':
          if (window.confirm(`Вы уверены, что хотите удалить пользователя ${selectedUser.username}?`)) {
            await adminService.deleteUser(selectedUser.id);
            alert(`Пользователь ${selectedUser.username} удален`);
          }
          break;
      }
      fetchUsers(); // Обновляем список пользователей
      setShowUserModal(false);
    } catch (error) {
      console.error('Ошибка при выполнении действия:', error);
      alert('Ошибка: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await adminService.changeUserRole(userId, newRole);
      alert('Роль пользователя успешно изменена');
      fetchUsers(); // Обновляем список пользователей
    } catch (error) {
      console.error('Ошибка при изменении роли:', error);
      alert('Ошибка при изменении роли: ' + error.message);
    }
  };

  // Функция для получения отображаемого названия роли
  const getRoleDisplayName = (role) => {
    const roleNames = {
      'admin': 'Администратор',
      'moderator': 'Модератор', 
      'editor': 'Редактор',
      'user': 'Пользователь'
    };
    return roleNames[role] || role;
  };

  // Обработчик изменения страницы
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // Обработчик изменения количества элементов на странице
  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1); // Сбрасываем на первую страницу при изменении количества элементов
  };

  // Функция для очистки поискового запроса
  const handleClearSearch = () => {
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Компонент пагинации
  const Pagination = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5; // Максимальное количество отображаемых номеров страниц
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }
    
    return (
      <div className="flex flex-col items-center mt-6 space-y-4">
        <div className="flex items-center space-x-1">
          <button 
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded ${currentPage === 1 ? 'bg-gray-200 text-gray-500' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
          >
            &laquo;
          </button>
          <button 
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded ${currentPage === 1 ? 'bg-gray-200 text-gray-500' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
          >
            &lsaquo;
          </button>
          
          {pageNumbers.map(number => (
            <button
              key={number}
              onClick={() => handlePageChange(number)}
              className={`px-3 py-1 rounded ${currentPage === number ? 'bg-blue-700 text-white' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
            >
              {number}
            </button>
          ))}
          
          <button 
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded ${currentPage === totalPages ? 'bg-gray-200 text-gray-500' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
          >
            &rsaquo;
          </button>
          <button 
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded ${currentPage === totalPages ? 'bg-gray-200 text-gray-500' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
          >
            &raquo;
          </button>
        </div>
        <div className="flex items-center space-x-2 text-sm">
          <span>
            Показано {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} из {totalItems}
          </span>
          <select 
            value={itemsPerPage} 
            onChange={handleItemsPerPageChange}
            className="px-2 py-1 border rounded"
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
        </div>
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Административная панель</h1>
      
      {/* Режим работы API для отладки */}
      <div className="text-xs bg-gray-100 p-2 mb-4 rounded">
        API URL: {import.meta.env.VITE_API_URL || '/api'} (режим разработки)
      </div>
      
      {/* Меню навигации */}
      <div className="flex mb-6 border-b border-gray-200">
        {currentTabs.includes('users') && (
          <button 
            onClick={() => handleTabChange('users')} 
            className={`px-4 py-2 font-medium ${activeTab === 'users' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500'}`}
          >
            Пользователи
          </button>
        )}
        {currentTabs.includes('items') && (
          <button 
            onClick={() => handleTabChange('items')} 
            className={`px-4 py-2 font-medium ${activeTab === 'items' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500'}`}
          >
            Вещи
          </button>
        )}
        {currentTabs.includes('shop') && (
          <button 
            onClick={() => handleTabChange('shop')} 
            className={`px-4 py-2 font-medium ${activeTab === 'shop' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500'}`}
          >
            Магазин
          </button>
        )}
        {currentTabs.includes('news') && (
          <button 
            onClick={() => handleTabChange('news')} 
            className={`px-4 py-2 font-medium ${activeTab === 'news' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-gray-500'}`}
          >
            Новости
          </button>
        )}
      </div>
      
      {!currentTabs.includes(activeTab) && (
        <div className="text-center py-8">
          <h3 className="text-xl font-semibold">Доступ запрещен</h3>
          <p className="text-gray-600">У вас нет прав для просмотра этого раздела</p>
        </div>
      )}
      
      {isLoading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          <span className="ml-3">Загрузка данных...</span>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-lg p-6">
          {/* Вкладка Пользователи */}
          {activeTab === 'users' && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Управление пользователями</h2>
              <div className="flex justify-between items-center mb-4">
                <input
                  type="text"
                  placeholder="Поиск пользователей..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md mr-2"
                />
                <button
                  onClick={handleClearSearch}
                  className="px-4 py-2 bg-red-500 text-white rounded-md"
                >
                  Сбросить
                </button>
              </div>
              <div className="overflow-x-auto">
                {users.length === 0 && searchQuery.trim() !== '' ? (
                  <div className="text-center text-gray-500 py-8">
                    Пользователь с таким ником не найден
                  </div>
                ) : (
                  <table className="min-w-full bg-white">
                    <thead>
                      <tr className="bg-gray-100 text-gray-600 uppercase text-sm leading-normal">
                        <th className="py-3 px-6 text-left">ID</th>
                        <th className="py-3 px-6 text-left">Имя пользователя</th>
                        <th className="py-3 px-6 text-left">Telegram ID</th>
                        <th className="py-3 px-6 text-left">Роль</th>
                        <th className="py-3 px-6 text-left">Статус</th>
                        <th className="py-3 px-6 text-center">Действия</th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-600">
                      {users.map(user => (
                        <tr key={user.id} className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="py-3 px-6 text-left">{user.id}</td>
                          <td className="py-3 px-6 text-left">{user.username}</td>
                          <td className="py-3 px-6 text-left">{user.telegramId}</td>
                          <td className="py-3 px-6 text-left">
                            <select 
                              value={user.role} 
                              onChange={(e) => handleRoleChange(user.id, e.target.value)}
                              className="px-2 py-1 border border-gray-300 rounded text-sm"
                            >
                              <option value="user">Пользователь</option>
                              <option value="editor">Редактор</option>
                              <option value="moderator">Модератор</option>
                              <option value="admin">Администратор</option>
                            </select>
                          </td>
                          <td className="py-3 px-6 text-left">
                            <span className={`px-2 py-1 rounded text-xs ${
                              user.isBanned ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                            }`}>
                              {user.isBanned ? 'Заблокирован' : 'Активен'}
                            </span>
                          </td>
                          <td className="py-3 px-6 text-center">
                            {user.isBanned ? (
                              <button 
                                onClick={() => openUserModal(user, 'unban')}
                                className="bg-green-500 text-white active:bg-green-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-2 mb-1"
                              >
                                Разблокировать
                              </button>
                            ) : (
                              <button 
                                onClick={() => openUserModal(user, 'ban')}
                                className="bg-yellow-500 text-white active:bg-yellow-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-2 mb-1"
                              >
                                Заблокировать
                              </button>
                            )}
                            <button 
                              onClick={() => openUserModal(user, 'delete')}
                              className="bg-red-500 text-white active:bg-red-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-1 mb-1"
                            >
                              Удалить
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              
              {/* Используем новый компонент пагинации */}
              {totalPages > 1 && <Pagination />}
              
              {/* Модальное окно для действий с пользователями */}
              {showUserModal && selectedUser && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
                    <h3 className="text-lg font-semibold mb-4">
                      {userAction === 'ban' && 'Заблокировать пользователя'}
                      {userAction === 'unban' && 'Разблокировать пользователя'}
                      {userAction === 'delete' && 'Удалить пользователя'}
                    </h3>
                    
                    <p className="mb-4">
                      Пользователь: <strong>{selectedUser.username}</strong>
                    </p>
                    
                    {userAction === 'ban' && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Причина блокировки:
                        </label>
                        <textarea
                          value={banReason}
                          onChange={(e) => setBanReason(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                          rows="3"
                          placeholder="Укажите причину блокировки"
                        />
                        
                        <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                          Длительность (часы):
                        </label>
                        <input
                          type="number"
                          value={banDuration}
                          onChange={(e) => setBanDuration(parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                          min="1"
                          max="8760"
                        />
                      </div>
                    )}
                    
                    {userAction === 'delete' && (
                      <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded">
                        <p className="text-red-800 text-sm">
                          ⚠️ Внимание! Это действие нельзя отменить. Все данные пользователя будут удалены.
                        </p>
                      </div>
                    )}
                    
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => setShowUserModal(false)}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                      >
                        Отмена
                      </button>
                      <button
                        onClick={handleUserAction}
                        className={`px-4 py-2 rounded-md text-white font-medium ${
                          userAction === 'delete' ? 'bg-red-600 hover:bg-red-700' :
                          userAction === 'ban' ? 'bg-yellow-600 hover:bg-yellow-700' :
                          'bg-green-600 hover:bg-green-700'
                        }`}
                      >
                        {userAction === 'ban' && 'Заблокировать'}
                        {userAction === 'unban' && 'Разблокировать'}
                        {userAction === 'delete' && 'Удалить'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* Вкладка Вещи */}
          {activeTab === 'items' && (
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Управление вещами</h2>
                {user?.role === 'admin' && (
                  <button 
                    onClick={() => setShowNewItemForm(!showNewItemForm)}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md"
                  >
                    {showNewItemForm ? 'Отмена' : 'Добавить вещь'}
                  </button>
                )}
              </div>
              
              {/* Добавляем поле поиска для предметов */}
              <div className="flex justify-between items-center mb-4">
                <input
                  type="text"
                  placeholder="Поиск предметов..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md mr-2"
                />
                <button
                  onClick={handleClearSearch}
                  className="px-4 py-2 bg-red-500 text-white rounded-md"
                >
                  Сбросить
                </button>
              </div>
              
              {/* Форма для добавления новой вещи */}
              {showNewItemForm && (
                <div className="bg-gray-50 p-6 mb-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4">Новая вещь</h3>
                  <form onSubmit={createItem} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Название вещи
                        <span className="text-red-500 ml-1">*</span>
                        <span className="text-xs text-gray-500 ml-2">
                          ({newItem.name.length}/255)
                        </span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={newItem.name}
                        onChange={handleNewItemChange}
                        className={`w-full px-3 py-2 border rounded-md ${
                          newItem.name.trim().length === 0
                            ? 'border-red-300 focus:border-red-500'
                            : 'border-gray-300 focus:border-blue-500'
                        }`}
                        placeholder="Введите название предмета"
                        maxLength="255"
                        required
                      />
                      {newItem.name.trim().length === 0 && (
                        <p className="text-red-500 text-xs mt-1">Название не может быть пустым</p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Категория</label>
                      <select 
                        name="slot" 
                        value={newItem.slot} 
                        onChange={handleNewItemChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="head">Шапка/Кепка (головной убор)</option>
                        <option value="chest">Тишка/Худи/Верхняя одежда</option>
                        <option value="legs">Джинсы/Штаны</option>
                        <option value="feet">Кроссовки (обувь)</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Тип вещи</label>
                      <select 
                        name="type" 
                        value={newItem.type} 
                        onChange={handleNewItemChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="clothing">Одежда</option>
                        <option value="accessory">Аксессуар</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Редкость</label>
                      <select 
                        name="rarity" 
                        value={newItem.rarity} 
                        onChange={handleNewItemChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="common">Обычная</option>
                        <option value="rare">Редкая</option>
                        <option value="epic">Эпическая</option>
                        <option value="mythic">Мифическая (Красный)</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Цена</label>
                      <input 
                        type="number" 
                        name="price" 
                        value={newItem.price} 
                        onChange={handleNewItemChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Тип валюты в магазине</label>
                      <select 
                        name="shopPriceType" 
                        value={newItem.shopPriceType} 
                        onChange={handleNewItemChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="coins">Глэмы (coins)</option>
                        <option value="donate_coins">Сапфиры (donate_coins)</option>
                      </select>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Описание</label>
                      <textarea 
                        name="description" 
                        value={newItem.description} 
                        onChange={handleNewItemChange} 
                        rows="3" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Изображение предмета</label>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                      />
                      {previewImage && (
                        <div className="mt-2">
                          <img src={previewImage} alt="Preview" className="h-20 w-20 object-cover rounded" />
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">3D модель (GLB)</label>
                      <input 
                        type="file" 
                        accept=".glb" 
                        onChange={handleModelChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                      />
                      {model3d && (
                        <p className="mt-1 text-sm text-green-600">
                          Файл выбран: {model3d.name}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <div className="flex items-center">
                        <input 
                          type="checkbox" 
                          id="isAvailableInShop" 
                          name="isAvailableInShop" 
                          checked={newItem.isAvailableInShop} 
                          onChange={handleNewItemChange} 
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded" 
                        />
                        <label htmlFor="isAvailableInShop" className="ml-2 block text-sm text-gray-700">
                          Доступно в магазине
                        </label>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex items-center">
                        <input 
                          type="checkbox" 
                          id="isLimited" 
                          name="isLimited" 
                          checked={newItem.isLimited} 
                          onChange={handleNewItemChange} 
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded" 
                        />
                        <label htmlFor="isLimited" className="ml-2 block text-sm text-gray-700">
                          Ограниченный выпуск
                        </label>
                      </div>
                      
                      {newItem.isLimited && (
                        <div className="mt-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Количество доступных</label>
                          <input 
                            type="number" 
                            name="totalAvailable" 
                            value={newItem.totalAvailable} 
                            onChange={handleNewItemChange} 
                            className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                            min="1"
                          />
                        </div>
                      )}
                    </div>
                    
                    <div className="md:col-span-2">
                      <button 
                        type="submit" 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:bg-gray-400"
                        disabled={isLoading}
                      >
                        {isLoading ? 'Создание...' : 'Создать предмет'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
              
              {/* Таблица с вещами */}
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white">
                  <thead>
                    <tr className="bg-gray-100 text-gray-600 uppercase text-sm leading-normal">
                      <th className="py-3 px-6 text-left">ID</th>
                      <th className="py-3 px-6 text-left">Изображение</th>
                      <th className="py-3 px-6 text-left">Название</th>
                      <th className="py-3 px-6 text-left">Тип</th>
                      <th className="py-3 px-6 text-left">Редкость</th>
                      <th className="py-3 px-6 text-left">Цена</th>
                      <th className="py-3 px-6 text-center">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-600">
                    {items.map(item => (
                      <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="py-3 px-6 text-left">{item.id}</td>
                        <td className="py-3 px-6 text-left">
                          {item.image && (
                            <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded" />
                          )}
                        </td>
                        <td className="py-3 px-6 text-left">{item.name}</td>
                        <td className="py-3 px-6 text-left">
                          {item.slot === 'head' && 'Головной убор'}
                          {item.slot === 'chest' && 'Верхняя одежда'}
                          {item.slot === 'legs' && 'Штаны'}
                          {item.slot === 'feet' && 'Обувь'}
                        </td>
                        <td className="py-3 px-6 text-left">
                          <span className={`px-2 py-1 rounded-full text-xs text-white ${
                            item.rarity === 'common' ? 'bg-gray-500' : 
                            item.rarity === 'rare' ? 'bg-blue-500' : 
                            item.rarity === 'epic' ? 'bg-purple-500' : 
                            item.rarity === 'mythic' ? 'bg-red-600' : 
                            'bg-yellow-500'
                          }`}>
                            {item.rarity === 'common' && 'Обычная'}
                            {item.rarity === 'rare' && 'Редкая'}
                            {item.rarity === 'epic' && 'Эпическая'}
                            {item.rarity === 'mythic' && 'Мифическая'}
                            {item.rarity === 'legendary' && 'Легендарная'}
                          </span>
                        </td>
                        <td className="py-3 px-6 text-left">{item.price}</td>
                        <td className="py-3 px-6 text-center">
                          <button className="bg-blue-500 text-white active:bg-blue-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-2 mb-1">Редактировать</button>
                          <button 
                            onClick={() => deleteItem(item.id)}
                            className="bg-red-500 text-white active:bg-red-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-1 mb-1"
                          >
                            Удалить
                          </button>
                          <button 
                            onClick={() => openGiveItemModal(item.id)}
                            className="bg-green-500 text-white active:bg-green-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-1 mb-1"
                          >
                            Выдать пользователю
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Используем новый компонент пагинации */}
              <Pagination />

              {/* Модальное окно выдачи предмета пользователю */}
              {showGiveItemModal && (
                <div className="fixed inset-0 z-50 overflow-auto flex bg-black bg-opacity-50">
                  <div className="relative p-6 bg-white w-full max-w-md m-auto flex-col flex rounded-lg">
                    <h3 className="text-lg font-semibold mb-4">Выдать предмет пользователю</h3>
                    
                    {/* Детали выбранного предмета */}
                    {selectedItemId && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-md">
                        <p className="text-sm">
                          <strong>ID предмета:</strong> {selectedItemId}
                        </p>
                        <p className="text-sm">
                          <strong>Название:</strong> {items.find(item => item.id === selectedItemId)?.name}
                        </p>
                      </div>
                    )}
                    
                    <form onSubmit={handleGiveItemToUser}>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Имя пользователя
                        </label>
                        <input 
                          type="text" 
                          value={usernameToGive} 
                          onChange={(e) => setUsernameToGive(e.target.value)} 
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                          required
                        />
                      </div>
                      
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Количество
                        </label>
                        <input 
                          type="number" 
                          value={quantityToGive} 
                          onChange={(e) => setQuantityToGive(parseInt(e.target.value) || 1)} 
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                          min="1"
                          required
                        />
                      </div>
                      
                      {giveItemStatus.message && (
                        <div className={`mb-4 p-3 rounded-md ${giveItemStatus.isError ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {giveItemStatus.message}
                        </div>
                      )}
                      
                      <div className="flex justify-end">
                        <button 
                          type="button" 
                          onClick={() => setShowGiveItemModal(false)} 
                          className="mr-2 px-4 py-2 text-gray-500 hover:text-gray-700"
                        >
                          Отмена
                        </button>
                        <button 
                          type="submit" 
                          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md"
                          disabled={isLoading}
                        >
                          {isLoading ? 'Загрузка...' : 'Выдать'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* Вкладка Магазин */}
          {activeTab === 'shop' && (
            <ShopManagement />
          )}
          
          {/* Вкладка Новости */}
          {activeTab === 'news' && (
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Управление новостями</h2>
                {user?.role !== 'moderator' && (
                  <button 
                    onClick={() => setShowNewNewsForm(!showNewNewsForm)}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md"
                  >
                    {showNewNewsForm ? 'Отмена' : 'Создать новость'}
                  </button>
                )}
              </div>
              
              {/* Форма для создания новой новости */}
              {showNewNewsForm && (
                <div className="bg-gray-50 p-6 mb-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4">Новая новость</h3>
                  <form onSubmit={createNews} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Заголовок новости</label>
                      <input 
                        type="text" 
                        name="title" 
                        value={newNews.title} 
                        onChange={handleNewNewsChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                        required 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Бренд (опционально)</label>
                      <select 
                        name="brandId" 
                        value={newNews.brandId} 
                        onChange={handleNewNewsChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="">Выберите бренд</option>
                        {brands.map(brand => (
                          <option key={brand.id} value={brand.id}>{brand.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Дата публикации</label>
                      <input 
                        type="date" 
                        name="publicationDate" 
                        value={newNews.publicationDate} 
                        onChange={handleNewNewsChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Изображение новости</label>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleNewsImageChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                      />
                      {newsPreviewImage && (
                        <div className="mt-2">
                          <img src={newsPreviewImage} alt="Preview" className="h-20 w-auto object-cover rounded" />
                        </div>
                      )}
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Содержание новости</label>
                      <textarea 
                        name="content" 
                        value={newNews.content} 
                        onChange={handleNewNewsChange} 
                        rows="5" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        required
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <button 
                        type="submit" 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                      >
                        Опубликовать новость
                      </button>
                    </div>
                  </form>
                </div>
              )}
              
              {/* Форма для редактирования новости */}
              {showEditNewsForm && editingNews && (
                <div className="bg-gray-50 p-6 mb-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4">Редактирование новости</h3>
                  <form onSubmit={saveEditedNews} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Заголовок новости</label>
                      <input 
                        type="text" 
                        name="title" 
                        value={editingNews.title} 
                        onChange={handleEditNewsChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                        required 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Бренд (опционально)</label>
                      <select 
                        name="brandId" 
                        value={editingNews.brandId} 
                        onChange={handleEditNewsChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="">Выберите бренд</option>
                        {brands.map(brand => (
                          <option key={brand.id} value={brand.id}>{brand.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Изображение новости</label>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleEditNewsImageChange} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                      />
                      {newsPreviewImage ? (
                        <div className="mt-2">
                          <img src={newsPreviewImage} alt="Preview" className="h-20 w-auto object-cover rounded" />
                        </div>
                      ) : editingNews.image && (
                        <div className="mt-2">
                          <img 
                            src={editingNews.image.startsWith('http') ? editingNews.image : `/uploads${editingNews.image}`} 
                            alt="Current" 
                            className="h-20 w-auto object-cover rounded" 
                          />
                          <p className="text-xs text-gray-500 mt-1">Текущее изображение (оставьте поле пустым, чтобы сохранить)</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Содержание новости</label>
                      <textarea 
                        name="content" 
                        value={editingNews.content} 
                        onChange={handleEditNewsChange} 
                        rows="5" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        required
                      />
                    </div>
                    
                    <div className="md:col-span-2 flex justify-end space-x-2">
                      <button 
                        type="button"
                        onClick={() => {
                          setShowEditNewsForm(false);
                          setEditingNews(null);
                          setNewsImage(null);
                          setNewsPreviewImage(null);
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700"
                      >
                        Отмена
                      </button>
                      <button 
                        type="submit" 
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded"
                      >
                        Сохранить изменения
                      </button>
                    </div>
                  </form>
                </div>
              )}
              
              {/* Таблица новостей на модерации */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-3">Новости на модерации</h3>
                {pendingNews.length === 0 ? (
                  <p className="text-gray-500">Нет новостей, требующих модерации</p>
                ) : (
                  <div className="overflow-x-auto">
                    {/* Форма для редактирования новости на модерации */}
                    {showEditPendingNewsForm && editingPendingNews && (
                      <div className="bg-gray-50 p-6 mb-6 rounded-lg">
                        <h3 className="text-lg font-semibold mb-4">Редактирование новости перед публикацией</h3>
                        <form onSubmit={saveEditedPendingNews} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Заголовок новости</label>
                            <input 
                              type="text" 
                              name="title" 
                              value={editingPendingNews.title} 
                              onChange={handleEditPendingNewsChange} 
                              className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                              required 
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Бренд (опционально)</label>
                            <select 
                              name="brandId" 
                              value={editingPendingNews.brandId} 
                              onChange={handleEditPendingNewsChange} 
                              className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            >
                              <option value="">Выберите бренд</option>
                              {brands.map(brand => (
                                <option key={brand.id} value={brand.id}>{brand.name}</option>
                              ))}
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Изображение новости</label>
                            <input 
                              type="file" 
                              accept="image/*" 
                              onChange={handleNewsImageChange} 
                              className="w-full px-3 py-2 border border-gray-300 rounded-md" 
                            />
                            {newsPreviewImage ? (
                              <div className="mt-2">
                                <img src={newsPreviewImage} alt="Preview" className="h-20 w-auto object-cover rounded" />
                              </div>
                            ) : editingPendingNews.image && (
                              <div className="mt-2">
                                <img 
                                  src={editingPendingNews.image.startsWith('http') ? editingPendingNews.image : `/uploads${editingPendingNews.image}`} 
                                  alt="Current" 
                                  className="h-20 w-auto object-cover rounded" 
                                />
                                <p className="text-xs text-gray-500 mt-1">Текущее изображение (оставьте поле пустым, чтобы сохранить)</p>
                              </div>
                            )}
                          </div>
                          
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Содержание новости</label>
                            <textarea 
                              name="content" 
                              value={editingPendingNews.content} 
                              onChange={handleEditPendingNewsChange} 
                              rows="5" 
                              className="w-full px-3 py-2 border border-gray-300 rounded-md"
                              required
                            />
                          </div>
                          
                          <div className="md:col-span-2 flex justify-end space-x-2">
                            <button 
                              type="button"
                              onClick={() => {
                                setShowEditPendingNewsForm(false);
                                setEditingPendingNews(null);
                                setNewsImage(null);
                                setNewsPreviewImage(null);
                              }}
                              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700"
                            >
                              Отмена
                            </button>
                            <button 
                              type="submit" 
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded"
                            >
                              Сохранить изменения
                            </button>
                            <button 
                              type="button"
                              onClick={() => approveNewsWithEdit(editingPendingNews.id)}
                              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded"
                            >
                              Одобрить и опубликовать
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                    
                    <table className="min-w-full bg-white">
                      <thead>
                        <tr className="bg-gray-100 text-gray-600 uppercase text-sm leading-normal">
                          <th className="py-3 px-6 text-left">ID</th>
                          <th className="py-3 px-6 text-left">Заголовок</th>
                          <th className="py-3 px-6 text-left">Дата создания</th>
                          <th className="py-3 px-6 text-left">Бренд</th>
                          <th className="py-3 px-6 text-center">Действия</th>
                        </tr>
                      </thead>
                      <tbody className="text-gray-600">
                        {pendingNews.map(news => (
                          <tr key={news.id} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="py-3 px-6 text-left">{news.id}</td>
                            <td className="py-3 px-6 text-left">{news.title}</td>
                            <td className="py-3 px-6 text-left">
                              {new Date(news.createdAt).toLocaleDateString('ru-RU')}
                            </td>
                            <td className="py-3 px-6 text-left">
                              {news.Brand ? news.Brand.name : 'Нет'}
                            </td>
                            <td className="py-3 px-6 text-center">
                              <button 
                                onClick={() => startEditingPendingNews(news)} 
                                className="bg-blue-500 text-white active:bg-blue-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-2 mb-1"
                              >
                                Редактировать
                              </button>
                              <button 
                                onClick={() => approveNews(news.id)} 
                                className="bg-green-500 text-white active:bg-green-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-2 mb-1"
                              >
                                Одобрить
                              </button>
                              <button 
                                onClick={() => rejectNews(news.id)} 
                                className="bg-red-500 text-white active:bg-red-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-1 mb-1"
                              >
                                Отклонить
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              
              {/* Таблица опубликованных новостей */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Опубликованные новости</h3>
                {approvedNews.length === 0 ? (
                  <p className="text-gray-500">Нет опубликованных новостей</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full bg-white">
                      <thead>
                        <tr className="bg-gray-100 text-gray-600 uppercase text-sm leading-normal">
                          <th className="py-3 px-6 text-left">ID</th>
                          <th className="py-3 px-6 text-left">Заголовок</th>
                          <th className="py-3 px-6 text-left">Дата публикации</th>
                          <th className="py-3 px-6 text-left">Просмотры</th>
                          <th className="py-3 px-6 text-left">Лайки</th>
                          <th className="py-3 px-6 text-center">Действия</th>
                        </tr>
                      </thead>
                      <tbody className="text-gray-600">
                        {approvedNews.map(news => (
                          <tr key={news.id} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="py-3 px-6 text-left">{news.id}</td>
                            <td className="py-3 px-6 text-left">{news.title}</td>
                            <td className="py-3 px-6 text-left">
                              {new Date(news.createdAt).toLocaleDateString('ru-RU')}
                            </td>
                            <td className="py-3 px-6 text-left">{news.views || 0}</td>
                            <td className="py-3 px-6 text-left">{news.likes || 0}</td>
                            <td className="py-3 px-6 text-center">
                              <button 
                                onClick={() => startEditingNews(news)} 
                                className="bg-blue-500 text-white active:bg-blue-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-2 mb-1"
                              >
                                Редактировать
                              </button>
                              <button 
                                onClick={() => deleteNews(news.id)} 
                                className="bg-red-500 text-white active:bg-red-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none mr-1 mb-1"
                              >
                                Удалить
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPage;
