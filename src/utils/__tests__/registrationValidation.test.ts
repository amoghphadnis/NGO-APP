import {
  getRegistrationValidationErrors,
  isRegistrationFormValid,
  RegistrationFormValues,
} from '@/utils/registrationValidation';

const BASE_VALID: RegistrationFormValues = {
  role: 'VP Employee',
  name: 'Anita Rao',
  email: 'anita@vidyaposhak.org',
  password: 'secret12',
  mobile: '9876543210',
  termsAccepted: true,
};

describe('Registration form validation and Create Account gating', () => {
  test('stays invalid when only termsAccepted is checked on an empty form', () => {
    expect(
      isRegistrationFormValid({
        role: '',
        name: '',
        email: '',
        password: '',
        mobile: '',
        termsAccepted: true,
      })
    ).toBe(false);
  });

  test('stays invalid until termsAccepted is also checked', () => {
    expect(isRegistrationFormValid({ ...BASE_VALID, termsAccepted: false })).toBe(false);
    expect(isRegistrationFormValid(BASE_VALID)).toBe(true);
  });

  test('requires districtID only for Volunteer and Branch Executives', () => {
    expect(isRegistrationFormValid({ ...BASE_VALID, role: 'Admin' })).toBe(true);
    expect(isRegistrationFormValid({ ...BASE_VALID, role: 'Volunteer' })).toBe(false);
    expect(
      isRegistrationFormValid({ ...BASE_VALID, role: 'Branch Executives', districtID: 1 })
    ).toBe(true);
  });

  test('validates email, password length, and 10-digit mobile number', () => {
    const errors = getRegistrationValidationErrors({
      role: 'Admin',
      name: '  ',
      email: 'not-an-email',
      password: '123',
      mobile: '12345',
      termsAccepted: true,
    });
    expect(errors.name).toBe('Name is required');
    expect(errors.email).toBe('Enter a valid email address');
    expect(errors.password).toBe('Password must be at least 6 characters');
    expect(errors.mobile).toBe('Enter a valid 10-digit mobile number');
  });
});
