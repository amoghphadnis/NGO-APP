import { isDistrictScopedRole } from './roleUtils';

export type RegistrationFieldName =
  | 'role'
  | 'districtID'
  | 'name'
  | 'email'
  | 'password'
  | 'mobile';

export interface RegistrationFormValues {
  role: string;
  districtID?: number;
  name: string;
  email: string;
  password: string;
  mobile: string;
  termsAccepted: boolean;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/;

/** Returns validation errors for required registration fields. */
export function getRegistrationValidationErrors(
  values: RegistrationFormValues
): Partial<Record<RegistrationFieldName, string>> {
  const errors: Partial<Record<RegistrationFieldName, string>> = {};
  const showDistrict = isDistrictScopedRole(values.role);

  if (!values.role) errors.role = 'Role is required';
  if (showDistrict && !values.districtID) errors.districtID = 'District is required';
  if (!values.name.trim()) errors.name = 'Name is required';

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address';
  }

  if (!values.password.trim()) {
    errors.password = 'Password is required';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  const trimmedMobile = values.mobile.trim();
  if (!trimmedMobile) {
    errors.mobile = 'Mobile number is required';
  } else if (!MOBILE_REGEX.test(trimmedMobile)) {
    errors.mobile = 'Enter a valid 10-digit mobile number';
  }

  return errors;
}

/** Registration button is enabled only when all required fields pass and terms are accepted. */
export function isRegistrationFormValid(values: RegistrationFormValues): boolean {
  return (
    values.termsAccepted &&
    Object.keys(getRegistrationValidationErrors(values)).length === 0
  );
}
