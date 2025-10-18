/**
 * Auth Module Integration Tests
 */

const request = require('supertest');
const app = require('../../../server');
const { User, Referral } = require('../../database');

describe('Auth Module Integration Tests', () => {
  
  describe('POST /api/auth/telegram-login', () => {
    afterEach(async () => {
      // Cleanup test users
      await User.destroy({ where: { telegramId: '123456789' }, force: true });
      await User.destroy({ where: { telegramId: '987654321' }, force: true });
    });
    
    it('should create new user and return token', async () => {
      const response = await request(app)
        .post('/api/auth/telegram-login')
        .send({
          telegramId: '123456789',
          username: 'testuser',
          firstName: 'Test',
          photoUrl: 'https://example.com/avatar.jpg',
          languageCode: 'en',
        });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.username).toBe('testuser');
      expect(response.body.user.telegramId).toBe('123456789');
    });
    
    it('should return existing user on subsequent login', async () => {
      // First login
      await request(app)
        .post('/api/auth/telegram-login')
        .send({
          telegramId: '123456789',
          username: 'testuser',
        });
      
      // Second login
      const response = await request(app)
        .post('/api/auth/telegram-login')
        .send({
          telegramId: '123456789',
          username: 'testuser_updated',
        });
      
      expect(response.status).toBe(200);
      expect(response.body.user.username).toBe('testuser_updated'); // Username should be updated
    });
    
    it('should handle referral code on new user creation', async () => {
      // Create referrer
      const referrer = await User.create({
        telegramId: '987654321',
        username: 'referrer',
        referralCode: 'TESTREF123',
      });
      
      // Create new user with referral code
      const response = await request(app)
        .post('/api/auth/telegram-login')
        .send({
          telegramId: '123456789',
          username: 'newuser',
          referralCode: 'TESTREF123',
        });
      
      expect(response.status).toBe(200);
      
      // Check referral was created
      const referral = await Referral.findOne({
        where: { referredUserId: response.body.user.id },
      });
      
      expect(referral).toBeTruthy();
      expect(referral.referrerId).toBe(referrer.id);
    });
    
    it('should return 400 if telegramId is missing', async () => {
      const response = await request(app)
        .post('/api/auth/telegram-login')
        .send({
          username: 'testuser',
        });
      
      expect(response.status).toBe(400);
      expect(response.body.message).toContain('Telegram ID');
    });
  });
  
  describe('POST /api/auth/check-user', () => {
    beforeAll(async () => {
      await User.create({
        telegramId: '111222333',
        username: 'existinguser',
      });
    });
    
    afterAll(async () => {
      await User.destroy({ where: { telegramId: '111222333' }, force: true });
    });
    
    it('should return true if user exists', async () => {
      const response = await request(app)
        .post('/api/auth/check-user')
        .send({ telegramId: '111222333' });
      
      expect(response.status).toBe(200);
      expect(response.body.exists).toBe(true);
    });
    
    it('should return false if user does not exist', async () => {
      const response = await request(app)
        .post('/api/auth/check-user')
        .send({ telegramId: '999888777' });
      
      expect(response.status).toBe(200);
      expect(response.body.exists).toBe(false);
    });
  });
  
  describe('GET /api/auth/profile', () => {
    let authToken;
    let testUser;
    
    beforeAll(async () => {
      // Create test user and get token
      testUser = await User.create({
        telegramId: '555666777',
        username: 'profiletest',
        coins: 1000,
        level: 5,
      });
      
      const authService = require('../services/authService');
      authToken = authService.generateToken(testUser);
    });
    
    afterAll(async () => {
      await User.destroy({ where: { telegramId: '555666777' }, force: true });
    });
    
    it('should return user profile with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.username).toBe('profiletest');
      expect(response.body.coins).toBe(1000);
      expect(response.body.level).toBe(5);
    });
    
    it('should return 401 without token', async () => {
      const response = await request(app)
        .get('/api/auth/profile');
      
      expect(response.status).toBe(401);
    });
  });
  
  describe('PUT /api/auth/profile', () => {
    let authToken;
    let testUser;
    
    beforeAll(async () => {
      testUser = await User.create({
        telegramId: '777888999',
        username: 'updatetest',
      });
      
      const authService = require('../services/authService');
      authToken = authService.generateToken(testUser);
    });
    
    afterAll(async () => {
      await User.destroy({ where: { telegramId: '777888999' }, force: true });
    });
    
    it('should update username', async () => {
      const response = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ username: 'updatedname' });
      
      expect(response.status).toBe(200);
      expect(response.body.username).toBe('updatedname');
    });
  });
  
  describe('GET /api/auth/friends', () => {
    let authToken;
    let testUser;
    let referredUser;
    
    beforeAll(async () => {
      testUser = await User.create({
        telegramId: '111000111',
        username: 'friendstest',
        referralCode: 'FRIENDS123',
      });
      
      referredUser = await User.create({
        telegramId: '222000222',
        username: 'referreduser',
        referredBy: testUser.id,
      });
      
      await Referral.create({
        referrerId: testUser.id,
        referredUserId: referredUser.id,
        status: 'active',
      });
      
      const authService = require('../services/authService');
      authToken = authService.generateToken(testUser);
    });
    
    afterAll(async () => {
      await Referral.destroy({ where: { referrerId: testUser.id }, force: true });
      await User.destroy({ where: { id: [testUser.id, referredUser.id] }, force: true });
    });
    
    it('should return user friends (referrals)', async () => {
      const response = await request(app)
        .get('/api/auth/friends')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.friends).toBeInstanceOf(Array);
      expect(response.body.friends.length).toBe(1);
      expect(response.body.friends[0].username).toBe('referreduser');
      expect(response.body.hasReferrals).toBe(true);
    });
  });
  
  describe('POST /api/auth/logout', () => {
    it('should return success message', async () => {
      const response = await request(app)
        .post('/api/auth/logout');
      
      expect(response.status).toBe(200);
      expect(response.body.message).toContain('Logged out');
    });
  });
});

