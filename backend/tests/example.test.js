// Example test to verify Jest configuration

describe('Jest Configuration Test', () => {
  it('should run basic test', () => {
    expect(1 + 1).toBe(2);
  });

  it('should support async/await', async () => {
    const asyncFunction = async () => {
      return 'Hello, Jest!';
    };
    const result = await asyncFunction();
    expect(result).toBe('Hello, Jest!');
  });

  it('should support promises', () => {
    return Promise.resolve('Test passed').then((data) => {
      expect(data).toBe('Test passed');
    });
  });

  it('should have access to environment variables', () => {
    expect(process.env.NODE_ENV).toBe('test');
    expect(process.env.JWT_SECRET).toBeDefined();
  });
});

describe('Supertest Configuration Test', () => {
  it('should be able to import supertest', () => {
    const request = require('supertest');
    expect(request).toBeDefined();
    expect(typeof request).toBe('function');
  });
});

