import {
  BANK_ACCOUNT_MAX_LENGTH,
  IFSC_LENGTH,
  requiredBankAccountSchema,
  requiredIfscSchema,
  sanitizeBankAccountDigits,
  sanitizeIfscInput,
} from '@/utils/bankInput';
import { renewalPayanaBankSchema } from '@/validation/renewalPayanaSchemas';
import { renewalPucBankSchema } from '@/validation/renewalPucSchemas';
import { renewalProfessionalBankSchema } from '@/validation/renewalProfessionalSchemas';
import { payanaUnifiedBankSchema } from '@/validation/payanaSchemas';
import { pucFormat11BankDetailsSchema } from '@/forms/pucFormat11/validation';
import { professionalFormat11BankDetailsSchema } from '@/forms/professionalFormat11/validation';

describe('bankInput sanitizers and schemas', () => {
  it('caps bank account numbers to 16 digits and strips non-digits', () => {
    expect(BANK_ACCOUNT_MAX_LENGTH).toBe(16);
    expect(sanitizeBankAccountDigits('1234-5678 9012 3456 7890')).toBe('1234567890123456');

    const schema = requiredBankAccountSchema();
    expect(schema.safeParse('1234567890123456').success).toBe(true);
    expect(schema.safeParse('12345678901234567').success).toBe(false);
    expect(schema.safeParse('12345').success).toBe(false);
    expect(schema.safeParse('12345ABC').success).toBe(false);
  });

  it('enforces IFSC structure (4 letters + 0 + 6 alphanumeric) and length 11', () => {
    expect(IFSC_LENGTH).toBe(11);
    expect(sanitizeIfscInput('sbin 0001a2b3')).toBe('SBIN0001A2B');

    const schema = requiredIfscSchema();
    expect(schema.safeParse('SBIN0001234').success).toBe(true);
    expect(schema.safeParse('ICIC0A1B2C3').success).toBe(true);
    expect(schema.safeParse('12340001234').success).toBe(false); // first 4 not letters
    expect(schema.safeParse('SBIN1001234').success).toBe(false); // 5th char not 0
    expect(schema.safeParse('SBIN000123').success).toBe(false); // too short
    expect(schema.safeParse('SBIN00012345').success).toBe(false); // too long
    expect(schema.safeParse('SBIN000-234').success).toBe(false); // non-alphanumeric
  });

  it('rejects >16 digit account numbers and invalid IFSC across all bank schemas', () => {
    const tooLongAccount = '12345678901234567';
    const validAccount = '1234567890123456';
    const badIfsc = 'SBIN1001234';
    const goodIfsc = 'SBIN0001234';

    expect(
      renewalPayanaBankSchema.safeParse({
        accountHolder: 'Student',
        accountNumber: tooLongAccount,
        ifsc: goodIfsc,
        bankName: 'SBI',
        branch: 'Main',
      }).success
    ).toBe(false);

    expect(
      renewalPayanaBankSchema.safeParse({
        accountHolder: 'Student',
        accountNumber: validAccount,
        ifsc: badIfsc,
        bankName: 'SBI',
        branch: 'Main',
      }).success
    ).toBe(false);

    expect(
      renewalPayanaBankSchema.safeParse({
        accountHolder: 'Student',
        accountNumber: validAccount,
        ifsc: goodIfsc,
        bankName: 'SBI',
        branch: 'Main',
      }).success
    ).toBe(true);

    expect(
      renewalPucBankSchema.safeParse({
        accountHolderName: 'Student',
        accountNumber: tooLongAccount,
        ifsc: goodIfsc,
        bankName: 'SBI',
        branchName: 'Main',
        parentBankBalance: 1000,
      }).success
    ).toBe(false);

    expect(
      renewalProfessionalBankSchema.safeParse({
        accountHolderName: 'Student',
        bankAccountNumber: validAccount,
        bankName: 'SBI',
        ifscCode: badIfsc,
        bankBranchName: 'Main',
        parentsBankBalance: 1000,
      }).success
    ).toBe(false);

    expect(
      payanaUnifiedBankSchema.safeParse({
        accountHolderName: 'Student',
        bankAccountNo: tooLongAccount,
        ifscCode: goodIfsc,
        bankName: 'SBI',
        branchName: 'Main',
      }).success
    ).toBe(false);

    expect(
      pucFormat11BankDetailsSchema.safeParse({
        AccountHolderName: 'Student',
        AccountNumber: validAccount,
        IFSCCode: badIfsc,
        BankName: 'SBI',
        BranchName: 'Main',
      }).success
    ).toBe(false);

    expect(
      professionalFormat11BankDetailsSchema.safeParse({
        AccountHolderName: 'Student',
        AccountNumber: tooLongAccount,
        IFSCCode: goodIfsc,
        BankName: 'SBI',
        BranchName: 'Main',
      }).success
    ).toBe(false);
  });
});
