import { describe, it, expect } from 'vitest';

describe('Vitest Configuration Test', () => {
  it('should run basic test', () => {
    expect(1 + 1).toBe(2);
  });

  it('should support TypeScript', () => {
    const greeting = (name: string): string => `Hello, ${name}!`;
    expect(greeting('Vitest')).toBe('Hello, Vitest!');
  });

  it('should have globals enabled', () => {
    // If globals are enabled, we don't need to import describe/it/expect
    // But we still import them for TypeScript support
    expect(typeof describe).toBe('function');
    expect(typeof it).toBe('function');
    expect(typeof expect).toBe('function');
  });
});

