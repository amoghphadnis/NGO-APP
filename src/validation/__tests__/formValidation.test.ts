import {
  DISTINCT_PHONE_ERROR,
  resolveAlternatePhoneError,
  sanitizePhoneDigits,
} from '@/utils/phoneInput';
import { payanaUnifiedAcademicSchema, payanaUnifiedPersonalSchema } from '@/validation/payanaSchemas';
import { pucFormat11AddressDetailsSchema } from '@/forms/pucFormat11/validation';
import { professionalFamilyDetailsSchema } from '@/validation/professionalSchemas';
import { pucFormat11AcademicSchema, pucFormat11PersonalSchema } from '@/validation/pucFormat11Schemas';
import { renewalPayanaAcademicSchema, renewalPayanaCampSchema, renewalPayanaFamilySchema, renewalPayanaPersonalSchema } from '@/validation/renewalPayanaSchemas';
import { renewalProfessionalAcademicSchema, renewalProfessionalBankSchema } from '@/validation/renewalProfessionalSchemas';
import { renewalPucAcademicSchema, renewalPucBankSchema, renewalPucStudentSchema } from '@/validation/renewalPucSchemas';
import { semiProfFamilySchema } from '@/validation/semiProfessionalSchemas';

describe('Mandatory & Conditional Form Validations', () => {
  describe('PUC (before login)', () => {
    it('requires SSLCTotalMarks and CollegeFees and rejects null/undefined', () => {
      const missing = pucFormat11AcademicSchema.safeParse({
        SSLCPercentage: 87.6,
        SSLCTotalMarks: null,
        CourseJoined: 1,
        CollegeName: 'Govt PU College',
        CollegeType: 1,
        CollegeFees: null,
      });
      expect(missing.success).toBe(false);
      if (!missing.success) {
        const paths = missing.error.issues.map((i) => i.path[0]);
        expect(paths).toContain('SSLCTotalMarks');
        expect(paths).toContain('CollegeFees');
      }
    });

    it('requires OtherDistrict when District is 11', () => {
      const base = {
        StudentName: 'Test',
        DateOfBirth: '2008-05-01',
        Gender: 1,
        ContactNumber: '9876543210',
        ResidentialAddress: 'Address',
        Place: 1,
        District: 11,
        OtherDistrict: '',
        Taluk: 'Dharwad',
      };
      expect(pucFormat11PersonalSchema.safeParse(base).success).toBe(false);
      expect(pucFormat11PersonalSchema.safeParse({ ...base, OtherDistrict: 'Mysuru' }).success).toBe(true);
    });
  });

  describe('Professional & Semi-Professional (before login)', () => {
    it('rejects null/undefined FamilyIncome in Professional family schema', () => {
      const res = professionalFamilyDetailsSchema.safeParse({
        FatherName: 'Father',
        MotherName: 'Mother',
        FatherOccupationID: 1,
        MotherOccupationID: 2,
        FamilyMembers: 4,
        HouseTypeID: 1,
        MonthlyRent: null,
        FamilyIncome: null,
      });
      expect(res.success).toBe(false);
    });

    it('accepts null MonthlyRent when cleared in Semi-Professional family schema', () => {
      const res = semiProfFamilySchema.safeParse({
        fatherName: 'Father',
        motherName: 'Mother',
        fatherOccupationID: 1,
        motherOccupationID: 2,
        familyMembers: 4,
        houseTypeID: 2,
        monthlyRent: null,
        familyIncome: 12000,
      });
      expect(res.success).toBe(true);
    });
  });

  describe('PUC Format 1.1 & Renewal forms (after login)', () => {
    it('requires OtherDistrict when District is 11 in PUC Format 1.1', () => {
      const invalid = pucFormat11AddressDetailsSchema.safeParse({
        District: 11,
        OtherDistrict: '   ',
        Taluk: 'Hubli',
        ResidentialAddress: 'Line 1, Hubli',
      });
      expect(invalid.success).toBe(false);
    });

    it('rejects null mandatory numeric fields in Renewal PUC & Renewal Professional', () => {
      expect(
        renewalPucAcademicSchema.safeParse({
          latestResult: '85%',
          scholarshipAmount: null,
          donorName: 'Donor',
          course: 'PUC',
          courseYear: '2nd Year',
          courseStream: 'Commerce',
          collegeName: 'College',
          collegeContact: '9876543210',
          collegeType: 'Aided',
          collegeFees: null,
          totalExpenses: null,
          achievements: 'None',
        }).success
      ).toBe(false);

      expect(
        renewalPucBankSchema.safeParse({
          accountHolderName: 'Student',
          accountNumber: '123456',
          ifsc: 'SBIN0001234',
          bankName: 'SBI',
          branchName: 'Main',
          parentBankBalance: null,
        }).success
      ).toBe(false);

      expect(
        renewalPucStudentSchema.safeParse({
          email: 's@test.com',
          applicantName: 'Student',
          vpid: 'VP123',
          whatsApp: '9876543210',
          district: 99,
          otherDistrict: '',
          taluk: 'Dharwad',
          address: 'Addr',
          currentAddress: 'Addr',
          gender: 'Female',
          dob: '2008-01-01',
        }).success
      ).toBe(false);

      expect(
        renewalProfessionalAcademicSchema.safeParse({
          studentAchievement: 'None',
          latestResultPercentage: null,
          totalScholarshipAmount: null,
          donorName: 'Donor',
          lettersWrittenToDonor: null,
          courseStudyingApplying: 'B.E',
          currentCourseYear: 2,
          courseStream: 'CS',
          collegeName: 'College',
          collegeContactNumber: '9876543210',
          collegeType: 'Aided',
          expectedCollegeFees: null,
          totalEducationalExpenses: null,
        }).success
      ).toBe(false);

      expect(
        renewalProfessionalBankSchema.safeParse({
          accountHolderName: 'Student',
          bankAccountNumber: '123456',
          bankName: 'SBI',
          ifscCode: 'SBIN0001234',
          bankBranchName: 'Main',
          parentsBankBalance: null,
        }).success
      ).toBe(false);
    });

    it('enforces conditional & mandatory fields in Renewal Payana', () => {
      expect(
        renewalPayanaPersonalSchema.safeParse({
          emailId: 's@test.com',
          district: '11',
          otherDistrict: '',
          taluk: 'Dharwad',
          payanaId: 'PAY-1',
          studentName: 'Student',
          dateOfBirth: '2006-01-01',
          residentialAddress: 'Addr',
          currentAddress: 'Addr',
          primaryNumber: '9876543210',
          place: '1',
          caste: '1',
        }).success
      ).toBe(false);

      expect(
        renewalPayanaFamilySchema.safeParse({
          fatherOccupation: '1',
          motherOccupation: '7',
          otherOccupation: '',
          familyIncome: 50000,
          collegeName: 'College',
          collegeType: '1',
        }).success
      ).toBe(false);

      expect(
        renewalPayanaAcademicSchema.safeParse({
          courseS: 'B.Com',
          courseStream: 'Commerce',
          annualFees: null,
          totalExpenses: null,
          scholarshipAmount: null,
          donorName: 'Donor',
          percentage: null,
          cetNeetRank: null,
        }).success
      ).toBe(false);

      expect(
        renewalPayanaCampSchema.safeParse({
          invitedToCamp: 'Yes',
          attendedCamp: 'Yes',
          campCount: null,
          campPlace: '',
          vdssAttended: 'Yes',
          vdss_Topics: '',
        }).success
      ).toBe(false);
    });

    it('enforces 10-digit mobile and contact limits across forms', () => {
      expect(sanitizePhoneDigits('98a765-43210999')).toBe('9876543210');

      const validRenewalPayanaPersonal = {
        emailId: 's@test.com',
        district: '1',
        otherDistrict: '',
        taluk: 'Dharwad',
        payanaId: 'PAY-1',
        studentName: 'Student',
        dateOfBirth: '2006-01-01',
        residentialAddress: 'Addr',
        currentAddress: 'Addr',
        primaryNumber: '9876543210',
        alternateNumber: '',
        place: '1',
        caste: '1',
      };
      expect(renewalPayanaPersonalSchema.safeParse(validRenewalPayanaPersonal).success).toBe(true);
      expect(
        renewalPayanaPersonalSchema.safeParse({
          ...validRenewalPayanaPersonal,
          primaryNumber: '1234567890',
        }).success
      ).toBe(false);
      expect(
        renewalPayanaPersonalSchema.safeParse({
          ...validRenewalPayanaPersonal,
          primaryNumber: '98765432101',
        }).success
      ).toBe(false);
      expect(
        renewalPayanaPersonalSchema.safeParse({
          ...validRenewalPayanaPersonal,
          alternateNumber: '98765',
        }).success
      ).toBe(false);
      expect(
        renewalPayanaPersonalSchema.safeParse({
          ...validRenewalPayanaPersonal,
          alternateNumber: '9876543210',
        }).success
      ).toBe(false);
      expect(
        renewalPayanaPersonalSchema.safeParse({
          ...validRenewalPayanaPersonal,
          alternateNumber: '9876543211',
        }).success
      ).toBe(true);

      const validRenewalPayanaFamily = {
        fatherOccupation: '1',
        motherOccupation: '3',
        otherOccupation: '',
        familyIncome: 50000,
        collegeName: 'College',
        collegeType: '1',
        collegeContact: '',
      };
      expect(
        renewalPayanaFamilySchema.safeParse({
          ...validRenewalPayanaFamily,
          collegeContact: '121212121212',
        }).success
      ).toBe(false);
      expect(
        renewalPayanaFamilySchema.safeParse({
          ...validRenewalPayanaFamily,
          collegeContact: '0836237812',
        }).success
      ).toBe(true);

      expect(
        payanaUnifiedAcademicSchema.safeParse({
          collegeName: 'College',
          collegeTypeID: 1,
          collegeCNumber: '121212121212121212',
          courseSA: 'Diploma',
          annualFees: '1000',
          totalExpenses: '2000',
          securedPercentage: '75',
        }).success
      ).toBe(false);

      expect(
        payanaUnifiedPersonalSchema.safeParse({
          studentName: 'Student',
          dateOfBirth: '2008-01-01',
          contactNumber: '9876543210',
          alternateNumber: '98765',
          email: 's@test.com',
          placeID: 1,
          residentialAddress: 'Addr',
          currentAddress: 'Addr',
          districtID: 1,
          taluka: 'Hubli',
          pincode: '580023',
        }).success
      ).toBe(false);

      expect(
        renewalPucStudentSchema.safeParse({
          email: 's@test.com',
          applicantName: 'Student',
          vpid: 'VP123',
          whatsApp: '9876543210',
          alternateNumber: '123',
          district: 1,
          taluk: 'Dharwad',
          address: 'Addr',
          currentAddress: 'Addr',
          gender: 'Female',
          dob: '2008-01-01',
        }).success
      ).toBe(false);

      // Primary and alternate phone numbers must not match
      expect(
        renewalPucStudentSchema.safeParse({
          email: 's@test.com',
          applicantName: 'Student',
          vpid: 'VP123',
          whatsApp: '9876543210',
          alternateNumber: '9876543210',
          district: 1,
          taluk: 'Dharwad',
          address: 'Addr',
          currentAddress: 'Addr',
          gender: 'Female',
          dob: '2008-01-01',
        }).success
      ).toBe(false);

      expect(
        payanaUnifiedPersonalSchema.safeParse({
          studentName: 'Student',
          dateOfBirth: '2008-01-01',
          contactNumber: '9876543210',
          alternateNumber: '9876543210',
          email: 's@test.com',
          placeID: 1,
          residentialAddress: 'Addr',
          currentAddress: 'Addr',
          districtID: 1,
          taluka: 'Hubli',
          pincode: '580023',
        }).success
      ).toBe(false);

      expect(
        pucFormat11PersonalSchema.safeParse({
          StudentName: 'Student',
          DateOfBirth: '2008-01-01',
          Gender: 1,
          ContactNumber: '9876543210',
          AlternateNumber: '9876543210',
          Email: 's@test.com',
          ResidentialAddress: 'Addr',
          Place: 1,
          District: 1,
          Taluk: 'Hubli',
        }).success
      ).toBe(false);

      expect(
        renewalPayanaAcademicSchema.safeParse({
          courseS: 'B.Com',
          courseStream: 'Commerce',
          annualFees: 10000,
          totalExpenses: 15000,
          scholarshipAmount: 5000,
          donorName: 'Donor',
          percentage: 85.75,
        }).success
      ).toBe(true);

      // Immediate inline error resolution for matching primary & alternate numbers
      expect(resolveAlternatePhoneError('6361737169', '6361737169', undefined)).toBe(
        DISTINCT_PHONE_ERROR
      );
      expect(resolveAlternatePhoneError('6361737169', '9876543210', DISTINCT_PHONE_ERROR)).toBeUndefined();
      expect(
        resolveAlternatePhoneError('6361737169', '123', 'Enter a valid 10-digit alternate number')
      ).toBe('Enter a valid 10-digit alternate number');
    });
  });
});
