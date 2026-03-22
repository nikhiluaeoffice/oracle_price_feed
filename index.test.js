const { describe, it } = require('node:test');
const assert = require('node:assert');

describe('Basic test', () => {
  it('should pass', () => {
    assert.strictEqual(1 + 1, 2);
  });
});
