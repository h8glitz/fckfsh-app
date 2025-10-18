/**
 * User Module Integration Tests
 */

const request = require('supertest');
const app = require('../../../server');
const { User, Referral } = require('../../database');
const authService = require('../../auth/services/authService');

describe('User Module Integration Tests', () => {
  let authToken;
  let testUser;
  
  beforeAll(async () => {
    // Create test user
    testUser = await User.create({
      telegramId: '888999000',
      username: 'usermoduletest',
      coins: 500,
      level: 3,
    });
    
    authToken = authService.generateToken(testUser);
  });
  
  afterAll(async () => {
    await User.destroy({ where: { id: testUser.id }, force: true });
  });
  
  describe('GET /api/users', () => {
    it('should search users by username', async () => {
      const response = await request(app)
        .get('/api/users?search=usermodule')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.some(u => u.username === 'usermoduletest')).toBe(true);
    });
  });
  
  describe('GET /api/referral/code', () => {
    it('should get or create referral code', async () => {
      const response = await request(app)
        .get('/api/referral/code')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('referralCode');
      expect(typeof response.body.referralCode).toBe('string');
    });
  });
  
  describe('GET /api/referral/stats', () => {
    it('should get referral statistics', async () => {
      const response = await request(app)
        .get('/api/referral/stats')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('totalReferrals');
      expect(response.body).toHaveProperty('totalEarnings');
      expect(response.body).toHaveProperty('referralCode');
    });
  });
  
  describe('GET /api/user-items/inventory', () => {
    it('should get user inventory', async () => {
      const response = await request(app)
        .get('/api/user-items/inventory')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('items');
      expect(Array.isArray(response.body.items)).toBe(true);
    });
  });
  
  describe('User Service Functions', () => {
    const userService = require('../services/userService');
    const userBalanceService = require('../services/userBalanceService');
    const referralService = require('../services/referralService');
    
    it('should get user by ID', async () => {
      const user = await userService.getUser(testUser.id);
      expect(user.id).toBe(testUser.id);
      expect(user.username).toBe('usermoduletest');
    });
    
    it('should get user balance', async () => {
      const balance = await userBalanceService.getUserBalance(testUser.id);
      expect(balance.userId).toBe(testUser.id);
      expect(balance.coins).toBe(500);
    });
    
    it('should generate referral code', async () => {
      const code = await referralService.getOrCreateReferralCode(testUser.id);
      expect(typeof code).toBe('string');
      expect(code.length).toBeGreaterThan(0);
    });
    
    it('should add balance', async () => {
      const initialBalance = await userBalanceService.getUserBalance(testUser.id);
      await userBalanceService.addBalance(testUser.id, 100, 'test', 'Test add balance');
      const newBalance = await userBalanceService.getUserBalance(testUser.id);
      
      expect(newBalance.coins).toBe(initialBalance.coins + 100);
    });
    
    it('should deduct balance', async () => {
      const initialBalance = await userBalanceService.getUserBalance(testUser.id);
      await userBalanceService.deductBalance(testUser.id, 50, 'test', 'Test deduct balance');
      const newBalance = await userBalanceService.getUserBalance(testUser.id);
      
      expect(newBalance.coins).toBe(initialBalance.coins - 50);
    });
  });
});

