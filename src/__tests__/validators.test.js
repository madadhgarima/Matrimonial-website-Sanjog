import {
  validateEmailFormat,
  validatePasswordRequirements
} from '../utils/validators.js';

describe('validateEmailFormat (Gmail-only registration)', () => {
  test('rejects empty and whitespace-only values', () => {
    expect(validateEmailFormat('').valid).toBe(false);
    expect(validateEmailFormat('   ').valid).toBe(false);
  });

  test('rejects addresses containing spaces', () => {
    const res = validateEmailFormat('john doe@gmail.com');
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/spaces/i);
  });

  test('rejects missing @, missing username and missing domain', () => {
    expect(validateEmailFormat('plainaddress').valid).toBe(false);
    expect(validateEmailFormat('@gmail.com').message).toMatch(/username is missing/i);
    expect(validateEmailFormat('someone@').message).toMatch(/domain is missing/i);
  });

  test('rejects non-gmail domains when gmailOnly is true', () => {
    const res = validateEmailFormat('priya@yahoo.com');
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/@gmail\.com/);
  });

  test('rejects leading/trailing and consecutive dots in gmail username', () => {
    expect(validateEmailFormat('.priya@gmail.com').valid).toBe(false);
    expect(validateEmailFormat('priya.@gmail.com').valid).toBe(false);
    expect(validateEmailFormat('pri..ya@gmail.com').valid).toBe(false);
  });

  test('accepts valid gmail addresses', () => {
    expect(validateEmailFormat('priya.sharma@gmail.com')).toEqual({ valid: true, message: '' });
    expect(validateEmailFormat('PRIYA+match@GMAIL.com').valid).toBe(true);
  });

  test('accepts generic domains when gmailOnly is false (contact form / demo account)', () => {
    expect(validateEmailFormat('garima@example.com', false).valid).toBe(true);
    expect(validateEmailFormat('not-an-email', false).valid).toBe(false);
  });
});

describe('validatePasswordRequirements (6-rule policy)', () => {
  test('rejects an empty password with all rules false', () => {
    const res = validatePasswordRequirements('');
    expect(res.valid).toBe(false);
    expect(res.rules).toEqual({
      len: false,
      upper: false,
      lower: false,
      num: false,
      special: false,
      noSpace: false
    });
  });

  test('reports each failed rule individually', () => {
    const res = validatePasswordRequirements('abc');
    expect(res.valid).toBe(false);
    expect(res.rules.len).toBe(false);
    expect(res.rules.upper).toBe(false);
    expect(res.rules.lower).toBe(true);
    expect(res.rules.num).toBe(false);
    expect(res.rules.special).toBe(false);
    expect(res.message).toMatch(/at least 8 characters/);
    expect(res.message).toMatch(/uppercase/);
  });

  test('rejects passwords containing spaces', () => {
    const res = validatePasswordRequirements('Garima @123');
    expect(res.valid).toBe(false);
    expect(res.rules.noSpace).toBe(false);
  });

  test('accepts the demo account password and other strong passwords', () => {
    expect(validatePasswordRequirements('Garima@123')).toMatchObject({ valid: true, message: '' });
    expect(validatePasswordRequirements('Str0ng!Pass').valid).toBe(true);
  });
});
