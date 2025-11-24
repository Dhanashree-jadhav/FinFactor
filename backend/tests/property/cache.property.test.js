const fc = require('fast-check');
const Cache = require('../../utils/cache');

describe('Cache Utility - Property-Based Tests', () => {
  
  /**
   * Feature: nasa-apod-explorer, Property 6: Cache-first retrieval
   * Validates: Requirements 4.1, 4.2
   * 
   * For any APOD date, when the same date is requested twice within the cache TTL period,
   * the second request should return cached data without calling the NASA API.
   */
  describe('Property 6: Cache-first retrieval', () => {
    test('second request within TTL returns same cached value', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }), // Random cache key
          fc.anything(), // Random value to cache
          (key, value) => {
            // Create cache with long TTL to ensure no expiry during test
            const cache = new Cache(100, 60 * 60 * 1000); // 1 hour TTL
            
            // First request: set the value
            cache.set(key, value);
            
            // Second request: get the value (should be from cache)
            const cachedValue = cache.get(key);
            
            // The cached value should match the original value
            return JSON.stringify(cachedValue) === JSON.stringify(value);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('cache returns null after TTL expiry', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          fc.anything(),
          (key, value) => {
            // Create cache with very short TTL
            const cache = new Cache(100, 1); // 1ms TTL
            
            cache.set(key, value);
            
            // Wait for expiry (synchronous approximation)
            const start = Date.now();
            while (Date.now() - start < 5) {
              // Busy wait for 5ms
            }
            
            // After TTL, should return null
            const result = cache.get(key);
            return result === null;
          }
        ),
        { numRuns: 100 }
      );
    });

    test('has() returns true for cached entries within TTL', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          fc.anything(),
          (key, value) => {
            const cache = new Cache(100, 60 * 60 * 1000);
            
            cache.set(key, value);
            
            // has() should return true immediately after setting
            return cache.has(key) === true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Feature: nasa-apod-explorer, Property 7: LRU cache eviction
   * Validates: Requirements 4.3
   * 
   * For any cache at maximum capacity, when a new entry is added,
   * the least recently accessed entry should be removed from the cache.
   */
  describe('Property 7: LRU cache eviction', () => {
    test('adding entry to full cache evicts least recently accessed', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 10 }), // Cache size
          fc.array(fc.string({ minLength: 1, maxLength: 20 }), { minLength: 1, maxLength: 50 }), // Keys
          (maxSize, keys) => {
            // Ensure we have enough unique keys
            const uniqueKeys = [...new Set(keys)];
            if (uniqueKeys.length < maxSize + 1) {
              return true; // Skip if not enough unique keys
            }

            const cache = new Cache(maxSize, 60 * 60 * 1000);
            
            // Fill cache to capacity
            for (let i = 0; i < maxSize; i++) {
              cache.set(uniqueKeys[i], `value${i}`);
            }
            
            // Access all entries except the first one to make it LRU
            for (let i = 1; i < maxSize; i++) {
              cache.get(uniqueKeys[i]);
            }
            
            // Add new entry, should evict the first key (LRU)
            cache.set(uniqueKeys[maxSize], `value${maxSize}`);
            
            // First key should be evicted
            const firstKeyEvicted = !cache.has(uniqueKeys[0]);
            // New key should exist
            const newKeyExists = cache.has(uniqueKeys[maxSize]);
            // Cache size should not exceed maxSize
            const sizeCorrect = cache.size() <= maxSize;
            
            return firstKeyEvicted && newKeyExists && sizeCorrect;
          }
        ),
        { numRuns: 100 }
      );
    });

    test('cache size never exceeds maxSize', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 20 }), // Max cache size
          fc.array(fc.tuple(fc.string(), fc.anything()), { minLength: 1, maxLength: 100 }), // Key-value pairs
          (maxSize, entries) => {
            const cache = new Cache(maxSize, 60 * 60 * 1000);
            
            // Add all entries
            for (const [key, value] of entries) {
              cache.set(key, value);
            }
            
            // Cache size should never exceed maxSize
            return cache.size() <= maxSize;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Feature: nasa-apod-explorer, Property 9: Cache timestamp storage
   * Validates: Requirements 4.5
   * 
   * For any APOD data retrieved from the NASA API, when stored in the cache,
   * the cache entry should include a timestamp for expiry tracking.
   */
  describe('Property 9: Cache timestamp storage', () => {
    test('cached entries expire after TTL period', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          fc.anything(),
          fc.integer({ min: 1, max: 10 }), // TTL in milliseconds
          (key, value, ttl) => {
            const cache = new Cache(100, ttl);
            
            cache.set(key, value);
            
            // Immediately after setting, should exist
            const existsImmediately = cache.has(key);
            
            // Wait for TTL to expire
            const start = Date.now();
            while (Date.now() - start < ttl + 5) {
              // Busy wait
            }
            
            // After TTL, should not exist
            const existsAfterTTL = cache.has(key);
            
            return existsImmediately === true && existsAfterTTL === false;
          }
        ),
        { numRuns: 100 }
      );
    });

    test('entries within TTL remain accessible', () => {
      fc.assert(
        fc.property(
          fc.array(fc.tuple(fc.string({ minLength: 1 }), fc.anything()), { minLength: 1, maxLength: 20 }),
          (entries) => {
            const cache = new Cache(100, 60 * 60 * 1000); // Long TTL
            
            // Create a map to track the final value for each key (handles duplicates)
            const finalEntries = new Map();
            for (const [key, value] of entries) {
              cache.set(key, value);
              finalEntries.set(key, value); // Track the last value set for each key
            }
            
            // All final entries should be accessible with their last set value
            return Array.from(finalEntries.entries()).every(([key, value]) => {
              const cached = cache.get(key);
              return JSON.stringify(cached) === JSON.stringify(value);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('updating entry resets timestamp', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          fc.anything(),
          fc.anything(),
          (key, value1, value2) => {
            const cache = new Cache(100, 100); // 100ms TTL
            
            // Set initial value
            cache.set(key, value1);
            
            // Wait half the TTL
            const start = Date.now();
            while (Date.now() - start < 50) {
              // Busy wait
            }
            
            // Update with new value (should reset timestamp)
            cache.set(key, value2);
            
            // Wait another 60ms (total 110ms from first set, but only 60ms from update)
            const start2 = Date.now();
            while (Date.now() - start2 < 60) {
              // Busy wait
            }
            
            // Entry should still exist because timestamp was reset
            const exists = cache.has(key);
            const correctValue = JSON.stringify(cache.get(key)) === JSON.stringify(value2);
            
            return exists && correctValue;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
