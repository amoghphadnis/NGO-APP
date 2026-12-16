/**
 * Form Submission Unit Tests
 * Tests the payload preparation and submission flow
 */

import { APP_TITLES, DASHBOARD_MENU_ITEMS } from '@/config/appContent';
import { PROFESSIONAL_UPLOAD_RULES, validateUpload as validateProfUpload } from '@/forms/professional/uploads';
import { PROFESSIONAL_FORMAT11_UPLOAD_RULES } from '@/forms/professionalFormat11/uploads';
import { validateUpload as validatePucUpload } from '@/forms/puc/uploads';
import { PUC_FORMAT11_UPLOAD_RULES } from '@/forms/pucFormat11/uploads';
import { validateSemiProfUpload } from '@/forms/semiProfessional/uploads';
import { validateDocumentUpload, validateFileType } from '@/utils/fileValidation';
import { isProfessionalForm, isPUCForm, PayanaFormValues, PucFormValues } from '@/types/forms';
import { SemiProfessionalFormValues } from '@/validation/semiProfessionalSchemas';
import { preparePayload } from '../preparePayload';
import { submitApplication } from '../submit';
import { validatePayload } from '../validatePayload';

// Mock the API modules
jest.mock('@/api/forms/professionalApi');
jest.mock('@/api/forms/pucApi');
jest.mock('@/api/forms/semiProfessionalApi');
jest.mock('@/api/forms/payanaApi');
jest.mock('@/api/forms/professionalFormat11Api');
jest.mock('@/api/forms/renewalPucApi');
jest.mock('@/api/forms/renewalProfessionalApi');
jest.mock('@/api/forms/renewalPayanaApi');

import { createPayanaStudent } from '@/api/forms/payanaApi';
import { createPUCStudent } from '@/api/forms/pucApi';
import { createProfessionalFormat11Student } from '@/api/forms/professionalFormat11Api';
import { createRenewalPucStudent } from '@/api/forms/renewalPucApi';
import { createRenewalProfessionalStudent } from '@/api/forms/renewalProfessionalApi';
import { createRenewalPayanaStudent } from '@/api/forms/renewalPayanaApi';

function formDataKeys(payload: FormData): string[] {
  const anyFd = payload as any;
  if (typeof anyFd.keys === 'function') {
    return Array.from(anyFd.keys() as Iterable<string>);
  }
  if (typeof anyFd.getParts === 'function') {
    return anyFd.getParts().map((p: any) => p.fieldName as string);
  }
  return [];
}

function buildValidPayana(overrides: Partial<PayanaFormValues> = {}): PayanaFormValues {
  return {
    personal: {
      studentName: 'Test Student',
      genderID: 1,
      casteCategoryID: 1,
      dateOfBirth: '2000-01-01',
    },
    contact: {
      email: 'test@test.com',
      contactNumber: '9876543210',
      alternateNumber: '9876543211',
    },
    address: {
      residentialAddress: 'Test Address',
      currentAddress: 'Test Address',
      taluka: 'Test Taluka',
      districtID: 1,
      otherDistrict: '',
      pincode: '560001',
      placeID: 2,
    },
    family: {
      fatherName: 'Test Father',
      motherName: 'Test Mother',
      fatherOccupationID: 1,
      motherOccupationID: 2,
      familyMembers: 4,
      familyIncome: '50000',
      parentBank: '10000',
    },
    category: {
      casteCategoryID: 1,
      houseTypeID: 1,
    },
    academic: {
      courseID: 1,
      collegeName: 'Test College',
      collegeTypeID: 1,
      collegeCNumber: '',
      courseSA: 'Test',
      courseStream: '',
      annualFees: '100000',
      totalExpenses: '150000',
      reference: 'Test Referrer',
      studentAchievements: 'District topper',
      securedPercentage: '85',
    },
    bank: {
      accountHolderName: 'Test Student',
      bankAccountNo: '1234567890',
      ifscCode: 'SBIN0001234',
      bankName: 'Test Bank',
      branchName: 'Test Branch',
    },
    documents: {
      houseVisitLink: 'https://maps.google.com/test',
    },
    agreement: {
      isAgreed: true,
    },
    ...overrides,
  };
}

function buildValidSemiProfessional(): SemiProfessionalFormValues {
  return {
    personal: {
      email: 'test@test.com',
      studentName: 'Test Student',
      dateOfBirth: '2000-01-01',
      contactNumber: '9876543210',
      alternateNumber: '9876543211',
      genderID: 1,
      casteCategoryID: 1,
      areaTypeID: 1,
      districtID: 1,
      otherDistrict: '',
      residentialAddress: 'Test Address',
      googleMapLink: 'https://maps.google.com/test',
    },
    family: {
      fatherName: 'Test Father',
      motherName: 'Test Mother',
      fatherOccupationID: 1,
      motherOccupationID: 2,
      familyMembers: 4,
      houseTypeID: 1,
      familyIncome: 50000,
    },
    academic: {
      puPercentage: 85,
      cetRank: 1234,
      ptRank: 5678,
      semiProfessionalCourseID: 3,
      courseApplying: 'B.Sc Nursing',
      courseStream: 'Nursing',
    },
    documents: {},
  };
}

function buildValidPucFormat11(overrides: Partial<PucFormValues> = {}): PucFormValues {
  return {
    personal: {
      StudentName: 'Test Student',
      DateOfBirth: '2005-06-15',
      Gender: 1,
      Caste: 2,
      Place: 3,
      ContactNumber: '9876543210',
      AlternateNumber: '9876543211',
      Email: 'test@test.com',
      ResidentialAddress: 'Test Residential Address',
      District: 1,
      OtherDistrict: '',
      Taluk: 'Test Taluk',
      PinCode: '560001',
    },
    contact: {
      Email: 'test@test.com',
      ContactNumber: '9876543210',
      AlternateNumber: '',
    },
    address: {
      District: 1,
      OtherDistrict: '',
      Taluk: 'Test Taluk',
      ResidentialAddress: 'Test Residential Address',
    },
    family: {
      FatherName: 'Test Father',
      MotherName: 'Test Mother',
      FatherOccupation: 1,
      MotherOccupation: 2,
      TotalFamilyMembers: 4,
      FamilyAnnualIncome: 50000,
      HouseTypeID: 1,
      ReferenceSourceID: 1,
    },
    academic: {
      SSLCPercentage: 85,
      SSLCTotalMarks: 510,
      CourseJoined: 1,
      CollegeName: 'Test College',
      CollegeType: 1,
      CollegeFees: 25000,
    },
    documents: {},
    ...overrides,
  };
}

function buildValidProfessionalFormat11(overrides: any = {}): any {
  return {
    guidelines: {
      guidelinesAccepted: true,
    },
    personal: {
      StudentName: 'Professional Student',
      Email: 'prof@test.com',
      DateOfBirth: '2004-05-10',
      ContactNumber: '9876543210',
      AlternateNumber: '9876543211',
      Gender: 1,
      Caste: 2,
      District: 1,
      Taluk: 'Dharwad',
      Place: 1,
      Pincode: '580001',
      ResidentialAddress: 'Line 1, Dharwad',
    },
    family: {
      FatherOccupation: 1,
      MotherOccupation: 2,
      TotalFamilyMembers: 4,
      FamilyAnnualIncome: 60000,
      ParentsBankBalance: 5000,
    },
    academic: {
      SecuredPercentage: 92.5,
      CetNeetRank: '12345',
      CourseJoined: 1,
      CourseStream: 'Computer Science',
      CollegeName: 'BVB Hubli',
      CollegeType: 1,
      CollegeFees: 80000,
      CollegeContactNumber: '0836-2378123',
    },
    bank: {
      AccountHolderName: 'Professional Student',
      AccountNumber: '123456789012',
      IFSCCode: 'SBIN0001234',
      BankName: 'State Bank of India',
      BranchName: 'Hubli Main',
    },
    documents: {},
    ...overrides,
  };
}

describe('Form Submission', () => {
  describe('preparePayload', () => {
    it('should emit Payana multipart fields and files with contract names', () => {
      const mockFormData = buildValidPayana({
        documents: {
          latestMarksCard: {
            file: { uri: 'file://test1.jpg', name: 'marksheet.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
          studentPassbookFP: {
            file: { uri: 'file://test2.jpg', name: 'passbook.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
          studentPhoto: {
            file: { uri: 'file://test3.jpg', name: 'photo.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
          dwellingUnit: {
            file: { uri: 'file://test4.jpg', name: 'house.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
          aadhaarCard: {
            file: { uri: 'file://test5.jpg', name: 'aadhaar.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
          houseVisitLink: 'https://maps.google.com/test',
        },
      });

      const payload = preparePayload('payana', mockFormData);
      expect(payload).toBeInstanceOf(FormData);

      const keys = formDataKeys(payload);

      // Required text fields
      expect(keys).toContain('StudentName');
      expect(keys).toContain('ContactNumber');
      expect(keys).toContain('Email');

      // Contract field names (not the old JSON names)
      expect(keys).toContain('AreaTypeID');
      expect(keys).not.toContain('PlaceID');
      expect(keys).toContain('RAddress');
      expect(keys).toContain('CAddress');
      expect(keys).toContain('StudentAchivements');
      expect(keys).toContain('securedPercentage');
      expect(keys).toContain('bankaccountno');
      expect(keys).toContain('ifsccode');

      // Files use exact contract multipart names
      expect(keys).toContain('latestmarkscard');
      expect(keys).toContain('studentpassbookFP');
      expect(keys).toContain('StudentPhoto');
      expect(keys).toContain('dwellingunit');
      expect(keys).toContain('adharcard');
    });

    it('should log missing files for Payana', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

      preparePayload('payana', buildValidPayana({ documents: { houseVisitLink: 'https://maps.google.com/test' } }));

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Missing file: latestMarksCard')
      );

      consoleSpy.mockRestore();
    });

    it('should emit Payana unified format multipart fields with contract names', () => {
      const unifiedPayana = {
        guidelines: { guidelinesAccepted: true },
        personal: {
          studentName: 'Payana Student',
          dateOfBirth: '2005-04-12',
          contactNumber: '9876543210',
          alternateNumber: '9876543211',
          email: 'payana@test.com',
          placeID: 1,
          residentialAddress: 'Residential Line',
          currentAddress: 'Current Line',
          districtID: 2,
          taluka: 'Dharwad',
          pincode: '580001',
        },
        family: {
          fatherName: 'Father Name',
          motherName: 'Mother Name',
          fatherOccupationID: 1,
          motherOccupationID: 2,
          familyIncome: '60000',
          parentBank: '5000',
          familyMembers: '4',
          casteCategoryID: 1,
        },
        academic: {
          collegeName: 'Test School',
          collegeTypeID: 1,
          collegeCNumber: '0836-234567',
          courseSA: 'PUC I - Commerce',
          courseStream: 'Commerce',
          annualFees: '15000',
          totalExpenses: '25000',
          reference: 'Referrer',
          studentAchievements: 'Topper',
          securedPercentage: '88.5',
        },
        bank: {
          accountHolderName: 'Payana Student',
          bankAccountNo: '987654321012',
          ifscCode: 'SBIN0001234',
          bankName: 'SBI',
          branchName: 'Main',
        },
        documents: {
          latestMarksCard: { file: { uri: 'file://m.jpg', name: 'm.jpg', type: 'image/jpeg' } },
          studentPassbookFP: { file: { uri: 'file://p.jpg', name: 'p.jpg', type: 'image/jpeg' } },
          studentPhoto: { file: { uri: 'file://s.jpg', name: 's.jpg', type: 'image/jpeg' } },
          dwellingUnit: { file: { uri: 'file://d.jpg', name: 'd.jpg', type: 'image/jpeg' } },
          aadhaarCard: { file: { uri: 'file://a.jpg', name: 'a.jpg', type: 'image/jpeg' } },
          houseVisitLink: 'https://maps.google.com/test',
        },
        agreement: { isAgreed: true },
      };

      const payload = preparePayload('payana', unifiedPayana);
      expect(payload).toBeInstanceOf(FormData);

      const keys = formDataKeys(payload);
      expect(keys).toContain('StudentName');
      expect(keys).toContain('DateOfBirth');
      expect(keys).toContain('ContactNumber');
      expect(keys).toContain('AlternateNumber');
      expect(keys).toContain('Email');
      expect(keys).toContain('AreaTypeID');
      expect(keys).toContain('RAddress');
      expect(keys).toContain('CAddress');
      expect(keys).toContain('DistrictID');
      expect(keys).toContain('Taluka');
      expect(keys).toContain('PinCode');
      expect(keys).toContain('FatherName');
      expect(keys).toContain('MotherName');
      expect(keys).toContain('MotherOccupationID');
      expect(keys).toContain('FamilyIncome');
      expect(keys).toContain('ParentBank');
      expect(keys).toContain('FamilyMembers');
      expect(keys).toContain('CasteCategoryID');
      expect(keys).toContain('CollegeName');
      expect(keys).toContain('CourseSA');
      expect(keys).toContain('AnnualFees');
      expect(keys).toContain('TotalExpenses');
      expect(keys).toContain('StudentAchivements');
      expect(keys).toContain('securedPercentage');
      expect(keys).toContain('AccountHolderName');
      expect(keys).toContain('bankaccountno');
      expect(keys).toContain('ifsccode');
      expect(keys).toContain('bankname');
      expect(keys).toContain('branchname');
      expect(keys).toContain('latestmarkscard');
      expect(keys).toContain('studentpassbookFP');
      expect(keys).toContain('StudentPhoto');
      expect(keys).toContain('dwellingunit');
      expect(keys).toContain('adharcard');
      expect(keys).toContain('HouseVisitLink');
    });

    it('should emit SemiProfessional multipart fields with contract names', () => {
      const payload = preparePayload('semiProfessional', buildValidSemiProfessional());
      const keys = formDataKeys(payload);

      // Contract fields must be present (aligned with web form)
      expect(keys).toContain('Email');
      expect(keys).toContain('StudentName');
      expect(keys).toContain('DOB');
      expect(keys).toContain('ContactNumber');
      expect(keys).toContain('GenderID');
      expect(keys).toContain('CasteCategoryID');
      expect(keys).toContain('AreaTypeID');
      expect(keys).toContain('DistrictID');
      expect(keys).toContain('OtherDistrict');
      expect(keys).toContain('ResidentialAddress');
      expect(keys).toContain('GoogleMapLink');
      expect(keys).toContain('FatherName');
      expect(keys).toContain('MotherName');
      expect(keys).toContain('FatherOccupationID');
      expect(keys).toContain('MotherOccupationID');
      expect(keys).toContain('FamilyMembers');
      expect(keys).toContain('HouseTypeID');
      expect(keys).toContain('FamilyIncome');
      expect(keys).toContain('PUPercentage');
      expect(keys).toContain('CETRank');
      expect(keys).toContain('PTRank');
      expect(keys).toContain('NEETRank');
      expect(keys).toContain('CourseApplying');
      expect(keys).toContain('CourseStream');

      // Backend SQL required fields must be present
      expect(keys).toContain('DateOfBirth');
      expect(keys).toContain('Address');
      expect(keys).toContain('PlaceID');
      expect(keys).toContain('AnnualIncome');
      expect(keys).toContain('SemiProfessionalCourseID');
      expect(keys).toContain('CollegeName');
      expect(keys).toContain('CollegeTypeID');
      expect(keys).toContain('CollegeFees');
      expect(keys).toContain('HouseVisitLink');
      expect(keys).not.toContain('StudentSelfie');
      expect(keys).not.toContain('CETRankSheet');
      expect(keys).not.toContain('PTRankSheet');
      expect(keys).not.toContain('DwellingUnitPhoto');
      expect(keys).not.toContain('MarksSheet12');
      expect(keys).not.toContain('HouseVideo');
      expect(keys).not.toContain('ElectricityBill');
      expect(keys).not.toContain('RationCard');
    });

    it('should emit SemiProfessional document file keys when documents are provided', () => {
      const data = buildValidSemiProfessional();
      data.documents = {
        studentSelfie: {
          file: { uri: 'file://selfie.jpg', name: 'selfie.jpg', type: 'image/jpeg' },
          uploadedAt: new Date().toISOString(),
        },
        cetRankSheet: {
          file: { uri: 'file://cet.pdf', name: 'cet.pdf', type: 'application/pdf' },
          uploadedAt: new Date().toISOString(),
        },
        ptRankSheet: {
          file: { uri: 'file://pt.pdf', name: 'pt.pdf', type: 'application/pdf' },
          uploadedAt: new Date().toISOString(),
        },
        dwellingUnitPhoto: {
          file: { uri: 'file://house.jpg', name: 'house.jpg', type: 'image/jpeg' },
          uploadedAt: new Date().toISOString(),
        },
        marksSheet12: {
          file: { uri: 'file://marks.jpg', name: 'marks.jpg', type: 'image/jpeg' },
          uploadedAt: new Date().toISOString(),
        },
        houseVideo: {
          file: { uri: 'file://video.mp4', name: 'video.mp4', type: 'video/mp4' },
          uploadedAt: new Date().toISOString(),
        },
        electricityBill: {
          file: { uri: 'file://bill.jpg', name: 'bill.jpg', type: 'image/jpeg' },
          uploadedAt: new Date().toISOString(),
        },
        incomeCertificate: {
          file: { uri: 'file://income.jpg', name: 'income.jpg', type: 'image/jpeg' },
          uploadedAt: new Date().toISOString(),
        },
        rationCard: {
          file: { uri: 'file://ration.jpg', name: 'ration.jpg', type: 'image/jpeg' },
          uploadedAt: new Date().toISOString(),
        },
      };
      const payload = preparePayload('semiProfessional', data);
      const keys = formDataKeys(payload);

      expect(keys).toContain('StudentSelfie');
      expect(keys).toContain('CETRankSheet');
      expect(keys).toContain('PTRankSheet');
      expect(keys).toContain('DwellingUnitPhoto');
      expect(keys).toContain('MarksSheet12');
      expect(keys).toContain('HouseVideo');
      expect(keys).toContain('ElectricityBill');
      expect(keys).toContain('IncomeCertificate');
      expect(keys).toContain('RationCard');
    });

    it('should emit PUC Format 1.1 multipart fields with contract names', () => {
      const mockFormData = buildValidPucFormat11({
        documents: {
          StudentSelfie: {
            file: { uri: 'file://selfie.jpg', name: 'selfie.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
          SSLCMarksCard: {
            file: { uri: 'file://sslc.jpg', name: 'sslc.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
          ElectricityBill: {
            file: { uri: 'file://bill.pdf', name: 'bill.pdf', type: 'application/pdf' },
            uploadedAt: new Date().toISOString(),
          },
          RationCard: {
            file: { uri: 'file://ration.jpg', name: 'ration.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
        },
      });

      const payload = preparePayload('puc', mockFormData);
      expect(payload).toBeInstanceOf(FormData);

      const keys = formDataKeys(payload);

      // Personal fields (contract names, not old names)
      expect(keys).toContain('StudentName');
      expect(keys).toContain('DateOfBirth');
      expect(keys).toContain('Gender');
      expect(keys).toContain('Caste');
      expect(keys).toContain('Place');

      // Contact fields
      expect(keys).toContain('Email');
      expect(keys).toContain('ContactNumber');

      // Address fields (both Format 1.1 and New_Students names for API compatibility)
      expect(keys).toContain('District');
      expect(keys).toContain('Taluk');
      expect(keys).toContain('ResidentialAddress');
      expect(keys).toContain('DistrictID');
      expect(keys).toContain('Taluka');
      expect(keys).toContain('Address');

      // Family fields (both Format 1.1 and New_Students names for API compatibility)
      expect(keys).toContain('FatherOccupation');
      expect(keys).toContain('MotherOccupation');
      expect(keys).toContain('TotalFamilyMembers');
      expect(keys).toContain('FamilyAnnualIncome');
      expect(keys).toContain('FatherOccupationID');
      expect(keys).toContain('MotherOccupationID');
      expect(keys).toContain('FamilyMembers');
      expect(keys).toContain('FamilyIncome');

      // Academic fields (both Format 1.1 and New_Students names for API compatibility)
      expect(keys).toContain('SSLCPercentage');
      expect(keys).toContain('CourseJoined');
      expect(keys).toContain('CollegeType');
      expect(keys).toContain('CollegeFees');
      expect(keys).toContain('CourseID');
      expect(keys).toContain('CollegeTypeID');
      expect(keys).toContain('ExpectedFees');
      expect(keys).toContain('SecuredPercentage');
      expect(keys).not.toContain('CollegeContactNumber');
      expect(keys).not.toContain('Achievement');

      // Bank fields (removed from PUC)
      expect(keys).not.toContain('ParentsBankBalance');
      expect(keys).not.toContain('AccountHolderName');
      expect(keys).not.toContain('AccountNumber');
      expect(keys).not.toContain('IFSCCode');
      expect(keys).not.toContain('BankName');
      expect(keys).not.toContain('BranchName');

      // File fields (both Format 1.1 and New_Students names)
      expect(keys).toContain('StudentSelfie');
      expect(keys).toContain('StudentPhoto');
      expect(keys).toContain('SSLCMarksCard');

      // Removed file fields should NOT be present
      expect(keys).not.toContain('FeeReceipts');
      expect(keys).not.toContain('BankPassbook');
      expect(keys).not.toContain('AadhaarCard');
    });

    it('should log missing files for PUC Format 1.1', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

      preparePayload('puc', buildValidPucFormat11({ documents: {} }));

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Missing required file: StudentSelfie')
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Missing required file: SSLCMarksCard')
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Missing required file: ElectricityBill')
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Missing required file: RationCard')
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Missing required file: IncomeCertificate')
      );

      consoleSpy.mockRestore();
    });

    it('should emit PUC Format 1.1 multipart fields for internal form', () => {
      const mockFormData = {
        personal: {
          StudentName: 'Deepa C',
          Email: 'deepa@example.com',
          ContactNumber: '9876543210',
          AlternateNumber: '9876543211',
          Gender: 2,
          DateOfBirth: '2008-05-15',
          Caste: 2,
          Place: 1,
        },
        address: {
          District: 1,
          Taluk: 'Dharwad',
          ResidentialAddress: 'Line 1, Dharwad',
          PinCode: '580001',
        },
        family: {
          FatherOccupation: 4,
          MotherOccupation: 3,
          TotalFamilyMembers: 4,
          FamilyAnnualIncome: 120000,
          ParentsBankBalance: 25000,
        },
        academic: {
          SSLCPercentage: 88.5,
          CourseJoined: 2,
          CollegeName: 'Govt PU College',
          CollegeType: 1,
          CollegeFees: 5000,
          CollegeContactNumber: '9876543212',
          Achievement: 'Sports champion',
        },
        bank: {
          AccountHolderName: 'Deepa C',
          AccountNumber: '123456789012',
          IFSCCode: 'SBIN0001234',
          BankName: 'State Bank of India',
          BranchName: 'Dharwad Main',
        },
        documents: {
          StudentSelfie: { file: { uri: 'file://selfie.jpg', name: 'selfie.jpg', type: 'image/jpeg' } },
          SSLCMarksCard: { file: { uri: 'file://sslc.jpg', name: 'sslc.jpg', type: 'image/jpeg' } },
          FeeReceipts: { file: { uri: 'file://fees.jpg', name: 'fees.jpg', type: 'image/jpeg' } },
          BankPassbook: { file: { uri: 'file://passbook.jpg', name: 'passbook.jpg', type: 'image/jpeg' } },
          AadhaarCard: { file: { uri: 'file://aadhaar.jpg', name: 'aadhaar.jpg', type: 'image/jpeg' } },
        },
      };

      const payload = preparePayload('pucFormat11', mockFormData);
      expect(payload).toBeInstanceOf(FormData);

      const keys = formDataKeys(payload);
      expect(keys).toContain('StudentName');
      expect(keys).toContain('Email');
      expect(keys).toContain('ContactNumber');
      expect(keys).toContain('Gender');
      expect(keys).toContain('Caste');
      expect(keys).toContain('Place');
      expect(keys).toContain('District');
      expect(keys).toContain('Taluk');
      expect(keys).toContain('ResidentialAddress');
      expect(keys).toContain('FatherOccupation');
      expect(keys).toContain('MotherOccupation');
      expect(keys).toContain('TotalFamilyMembers');
      expect(keys).toContain('FamilyAnnualIncome');
      expect(keys).toContain('ParentsBankBalance');
      expect(keys).toContain('SSLCPercentage');
      expect(keys).toContain('CourseJoined');
      expect(keys).toContain('CollegeName');
      expect(keys).toContain('CollegeType');
      expect(keys).toContain('CollegeFees');
      expect(keys).toContain('CollegeContactNumber');
      expect(keys).toContain('Achievement');
      expect(keys).toContain('AccountHolderName');
      expect(keys).toContain('AccountNumber');
      expect(keys).toContain('IFSCCode');
      expect(keys).toContain('BankName');
      expect(keys).toContain('BranchName');
      expect(keys).toContain('StudentSelfie');
      expect(keys).toContain('SSLCMarksCard');
      expect(keys).toContain('FeeReceipts');
      expect(keys).toContain('BankPassbook');
      expect(keys).toContain('AadhaarCard');
    });

    it('should emit Professional Format 1.1 multipart fields for internal form', () => {
      const mockFormData = buildValidProfessionalFormat11({
        documents: {
          PucMarksCard: { file: { uri: 'file://puc.jpg', name: 'puc.jpg', type: 'image/jpeg' } },
          IncomeCertificate: { file: { uri: 'file://income.jpg', name: 'income.jpg', type: 'image/jpeg' } },
          RationCard: { file: { uri: 'file://ration.jpg', name: 'ration.jpg', type: 'image/jpeg' } },
          ElectricityBill: { file: { uri: 'file://elec.jpg', name: 'elec.jpg', type: 'image/jpeg' } },
          CollegeID: { file: { uri: 'file://cid.jpg', name: 'cid.jpg', type: 'image/jpeg' } },
          AdmissionProof: { file: { uri: 'file://adm.jpg', name: 'adm.jpg', type: 'image/jpeg' } },
          FeeReceipts: { file: { uri: 'file://fees.jpg', name: 'fees.jpg', type: 'image/jpeg' } },
          ExpenditureCertificate: { file: { uri: 'file://exp.jpg', name: 'exp.jpg', type: 'image/jpeg' } },
          StudentPhoto: { file: { uri: 'file://photo.jpg', name: 'photo.jpg', type: 'image/jpeg' } },
          PhotoInFrontOfCollege: { file: { uri: 'file://front.jpg', name: 'front.jpg', type: 'image/jpeg' } },
          DwellingUnitPhoto: { file: { uri: 'file://house.jpg', name: 'house.jpg', type: 'image/jpeg' } },
          CetNeetRankSheet: { file: { uri: 'file://rank.jpg', name: 'rank.jpg', type: 'image/jpeg' } },
          BankPassbook: { file: { uri: 'file://passbook.jpg', name: 'passbook.jpg', type: 'image/jpeg' } },
          AadhaarCard: { file: { uri: 'file://aadhaar.jpg', name: 'aadhaar.jpg', type: 'image/jpeg' } },
          SelfDeclarationLetter: { file: { uri: 'file://decl.jpg', name: 'decl.jpg', type: 'image/jpeg' } },
        },
      });

      const payload = preparePayload('professionalFormat11', mockFormData);
      expect(payload).toBeInstanceOf(FormData);

      const keys = formDataKeys(payload);
      expect(keys).toContain('StudentName');
      expect(keys).toContain('Email');
      expect(keys).toContain('ContactNumber');
      expect(keys).toContain('AlternateNumber');
      expect(keys).toContain('Gender');
      expect(keys).toContain('Caste');
      expect(keys).toContain('District');
      expect(keys).toContain('Taluk');
      expect(keys).toContain('Place');
      expect(keys).toContain('Pincode');
      expect(keys).toContain('ResidentialAddress');
      expect(keys).toContain('FatherOccupation');
      expect(keys).toContain('MotherOccupation');
      expect(keys).toContain('TotalFamilyMembers');
      expect(keys).toContain('FamilyAnnualIncome');
      expect(keys).toContain('ParentsBankBalance');
      expect(keys).toContain('SecuredPercentage');
      expect(keys).toContain('CetNeetRank');
      expect(keys).toContain('CourseJoined');
      expect(keys).toContain('CourseStream');
      expect(keys).toContain('CollegeName');
      expect(keys).toContain('CollegeType');
      expect(keys).toContain('CollegeFees');
      expect(keys).toContain('CollegeContactNumber');
      expect(keys).toContain('AccountHolderName');
      expect(keys).toContain('AccountNumber');
      expect(keys).toContain('IFSCCode');
      expect(keys).toContain('BankName');
      expect(keys).toContain('BranchName');
      expect(keys).toContain('PucMarksCard');
      expect(keys).toContain('IncomeCertificate');
      expect(keys).toContain('RationCard');
      expect(keys).toContain('ElectricityBill');
      expect(keys).toContain('CollegeID');
      expect(keys).toContain('AdmissionProof');
      expect(keys).toContain('FeeReceipts');
      expect(keys).toContain('ExpenditureCertificate');
      expect(keys).toContain('StudentPhoto');
      expect(keys).toContain('PhotoInFrontOfCollege');
      expect(keys).toContain('DwellingUnitPhoto');
      expect(keys).toContain('CetNeetRankSheet');
      expect(keys).toContain('BankPassbook');
      expect(keys).toContain('AadhaarCard');
      expect(keys).toContain('SelfDeclarationLetter');
    });
  });

  describe('validatePayload', () => {
    it('should validate Payana schema successfully', () => {
      const result = validatePayload('payana', buildValidPayana());

      expect(result.success).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    it('should fail Payana validation with missing required fields', () => {
      const invalidPayana = {
        personal: {},
        contact: {},
        address: {},
        family: {},
        category: {},
        academic: {},
        bank: {},
        documents: {},
        agreement: {},
      } as any;

      const result = validatePayload('payana', invalidPayana);

      expect(result.success).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors?.length).toBeGreaterThan(0);
    });

    it('should validate SemiProfessional schema', () => {
      const result = validatePayload('semiProfessional', buildValidSemiProfessional());

      expect(result.success).toBe(true);
    });

    it('should fail SemiProfessional validation without required occupation IDs', () => {
      const base = buildValidSemiProfessional();
      const invalidSemiPro: SemiProfessionalFormValues = {
        ...base,
        family: { ...base.family, fatherOccupationID: 0, motherOccupationID: 0 },
      };

      const result = validatePayload('semiProfessional', invalidSemiPro);

      expect(result.success).toBe(false);
    });

    it('should validate PUC Format 1.1 schema successfully', () => {
      const result = validatePayload('puc', buildValidPucFormat11());

      expect(result.success).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    it('should fail PUC validation with missing required fields', () => {
      const invalidPuc = {
        personal: {},
        contact: {},
        address: {},
        family: {},
        academic: {},
        bank: {},
        documents: {},
      } as any;

      const result = validatePayload('puc', invalidPuc);

      expect(result.success).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors?.length).toBeGreaterThan(0);
    });

    it('should fail PUC validation with zero Gender or Caste', () => {
      const base = buildValidPucFormat11();
      const invalidPuc: PucFormValues = {
        ...base,
        personal: { ...base.personal, Gender: 0, Caste: 0 },
      };

      const result = validatePayload('puc', invalidPuc);

      expect(result.success).toBe(false);
    });
  });

  describe('submitApplication', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should route payana form to createPayanaStudent', async () => {
      const mockPayload = new FormData();
      (createPayanaStudent as jest.Mock).mockResolvedValue({
        success: true,
        message: 'Payana student created successfully',
      });

      const result = await submitApplication('payana', mockPayload);

      expect(createPayanaStudent).toHaveBeenCalledWith(mockPayload);
      expect(result.success).toBe(true);
    });

    it('should route puc form to createPUCStudent', async () => {
      const mockPayload = new FormData();
      (createPUCStudent as jest.Mock).mockResolvedValue({
        success: true,
        message: 'PUC student created successfully',
      });

      const result = await submitApplication('puc', mockPayload);

      expect(createPUCStudent).toHaveBeenCalledWith(mockPayload);
      expect(result.success).toBe(true);
    });

    it('should route professionalFormat11 form to createProfessionalFormat11Student', async () => {
      const mockPayload = new FormData();
      (createProfessionalFormat11Student as jest.Mock).mockResolvedValue({
        success: true,
        message: 'Professional student saved successfully.',
      });

      const result = await submitApplication('professionalFormat11', mockPayload);

      expect(createProfessionalFormat11Student).toHaveBeenCalledWith(mockPayload);
      expect(result.success).toBe(true);
    });

    it('should return error for unsupported form type', async () => {
      const mockPayload = new FormData();
      
      const result = await submitApplication('unknown' as any, mockPayload);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('Unsupported form type');
      }
    });

    it('should handle API errors gracefully', async () => {
      const mockPayload = new FormData();
      (createPayanaStudent as jest.Mock).mockRejectedValue(new Error('Network error'));

      await expect(submitApplication('payana', mockPayload)).rejects.toThrow('Network error');

      // Verify the thrown error carries a submissionId for UI correlation.
      try {
        await submitApplication('payana', mockPayload);
      } catch (error: any) {
        expect(error.submissionId).toBeDefined();
        expect(error.submissionId).toMatch(/^sub_[0-9a-f]{8}$/);
      }
    });

    it('should normalize areas into places for PUC dropdowns', () => {
      const { normalizePUCDropdowns } = require('@/api/transformers/normalizeDropdowns');
      const apiResponse = {
        success: true,
        areas: [
          { Disabled: false, Group: null, Selected: false, Text: 'Urban', Value: '1' },
          { Disabled: false, Group: null, Selected: false, Text: 'Rural', Value: '2' },
          { Disabled: false, Group: null, Selected: false, Text: 'Semi-Urban', Value: '3' },
        ],
      };
      const normalized = normalizePUCDropdowns(apiResponse);
      expect(normalized.places).toBeDefined();
      expect(normalized.places).toHaveLength(3);
      expect(normalized.places![0]).toEqual({ value: '1', label: 'Urban' });
      expect(normalized.places![1]).toEqual({ value: '2', label: 'Rural' });
      expect(normalized.places![2]).toEqual({ value: '3', label: 'Semi-Urban' });
    });

    it('should allow Expo convertFormDataAsync to process attached files without throwing Unsupported FormDataPart implementation', async () => {
      const { convertFormDataAsync } = require('expo/src/winter/fetch/convertFormData');
      const mockFormData = buildValidPucFormat11({
        documents: {
          StudentSelfie: {
            file: { uri: 'file://selfie.jpg', name: 'selfie.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
          SSLCMarksCard: {
            file: { uri: 'file://sslc.jpg', name: 'sslc.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
          ElectricityBill: {
            file: { uri: 'file://bill.pdf', name: 'bill.pdf', type: 'application/pdf' },
            uploadedAt: new Date().toISOString(),
          },
          RationCard: {
            file: { uri: 'file://ration.jpg', name: 'ration.jpg', type: 'image/jpeg' },
            uploadedAt: new Date().toISOString(),
          },
        },
      });

      const payload = preparePayload('puc', mockFormData);
      await expect(convertFormDataAsync(payload)).resolves.toHaveProperty('boundary');
    });

    it('should prepare and submit renewalPuc step payload successfully', async () => {
      (createRenewalPucStudent as jest.Mock).mockResolvedValueOnce({
        success: true,
        data: { RenewalId: 101 },
      });

      const renewalFormData = {
        personal: {
          email: 'student@example.com',
          applicantName: 'Test Student',
          vpid: 'VP9999',
          whatsApp: '9876543210',
          district: 1,
          taluk: 'Dharwad',
          gender: 'Female',
          address: 'Main Street',
          currentAddress: 'Hostel',
          dob: '2005-01-01',
        },
        academic: {
          latestResult: '88%',
          scholarshipAmount: 15000,
          donorName: 'Test Donor',
          lettersCount: 2,
          course: 'PUC',
          courseYear: '2nd Year',
          courseStream: 'Science',
          collegeName: 'Kittel College',
          collegeContact: '9876543210',
          collegeType: 'Aided',
          collegeFees: 8000,
          totalExpenses: 20000,
          achievements: 'Rank holder',
        },
        camp: {
          invitedToCamp: 'Yes',
          attendedCamp: 'Yes',
          campCount: 2,
          campPlace: 'Dharwad',
          vdssAttended: 'Yes',
          vdss_Topics: 'Leadership',
        },
        bank: {
          accountHolderName: 'Test Student',
          accountNumber: '1234567890',
          ifsc: 'SBIN0001234',
          bankName: 'SBI',
          branchName: 'Dharwad',
          parentBankBalance: 5000,
        },
        documents: {
          marksheet: {
            file: { uri: 'file://marks.pdf', name: 'marks.pdf', type: 'application/pdf' },
          },
        },
      };

      const payload = preparePayload('renewalPuc', renewalFormData);
      const keys = formDataKeys(payload);

      expect(keys).toContain('ApplicantName');
      expect(keys).toContain('VPID');
      expect(keys).toContain('ScholarshipAmount');
      expect(keys).toContain('InvitedToCamp');
      expect(keys).toContain('AccountHolderName');
      expect(keys).toContain('Marksheet');

      const response = await submitApplication('renewalPuc', payload);
      expect(response.success).toBe(true);
      expect(createRenewalPucStudent).toHaveBeenCalledWith(payload);
    });

    it('should prepare and submit renewalProfessional step payload successfully', async () => {
      (createRenewalProfessionalStudent as jest.Mock).mockResolvedValueOnce({
        success: true,
        data: { prId: 202 },
      });

      const renewalProfFormData = {
        personal: {
          applicantName: 'Professional Student',
          vpidNumber: 'VP8888',
          whatsAppNumber: '9123456780',
          alternateNumber: '',
          emailID: 'prof.student@example.com',
          district: 'Belagavi',
          otherDistrict: '',
          taluk: 'Chikodi',
          residentialAddress: 'College Road',
          gender: 'Male',
        },
        academic: {
          studentAchievement: 'Published research paper',
          latestResultPercentage: 82.5,
          totalScholarshipAmount: 25000,
          donorName: 'Corporate Donor',
          lettersWrittenToDonor: 3,
          courseStudyingApplying: 'B.E',
          currentCourseYear: 3,
          courseStream: 'Computer Science',
          collegeName: 'KLE Tech',
          collegeContactNumber: '0831234567',
          collegeType: 'Private',
          expectedCollegeFees: 50000,
          totalEducationalExpenses: 75000,
        },
        bank: {
          accountHolderName: 'Professional Student',
          bankAccountNumber: '987654321098',
          bankName: 'Canara Bank',
          ifscCode: 'CNRB0001234',
          bankBranchName: 'Belagavi',
          parentsBankBalance: 12000,
        },
        documents: {
          latestMarksheetFile: {
            file: { uri: 'file://sem5.pdf', name: 'sem5.pdf', type: 'application/pdf' },
          },
          collegeFrontPhotoFile: {
            file: { uri: 'file://college.jpg', name: 'college.jpg', type: 'image/jpeg' },
          },
        },
      };

      const payload = preparePayload('renewalProfessional', renewalProfFormData);
      const keys = formDataKeys(payload);

      expect(keys).toContain('ApplicantName');
      expect(keys).toContain('VPIDNumber');
      expect(keys).toContain('StudentAchievement');
      expect(keys).toContain('CurrentCourseYear');
      expect(keys).toContain('AccountHolderName');
      expect(keys).toContain('LatestMarksheetFile');
      expect(keys).toContain('CollegeFrontPhotoFile');

      const response = await submitApplication('renewalProfessional', payload);
      expect(response.success).toBe(true);
      expect(createRenewalProfessionalStudent).toHaveBeenCalledWith(payload);
    });

    it('prepares and submits renewalPayana form payload correctly', async () => {
      (createRenewalPayanaStudent as jest.Mock).mockResolvedValueOnce({
        success: true,
        data: { payanaId: 303 },
      });

      const renewalPayanaFormData = {
        personal: {
          emailId: 'payana.student@example.com',
          district: '1',
          otherDistrict: '',
          taluk: 'Dharwad',
          payanaId: 'PAY9999',
          studentName: 'Payana Student',
          dateOfBirth: '2004-06-15',
          residentialAddress: 'Haliyal Road, Dharwad',
          currentAddress: 'Haliyal Road, Dharwad',
          primaryNumber: '9988776655',
          alternateNumber: '9988776654',
          place: '1',
          caste: '2',
        },
        family: {
          fatherOccupation: '5',
          motherOccupation: '3',
          otherOccupation: '',
          familyIncome: 45000,
          bankBalance: 3000,
          collegeName: 'KCD Dharwad',
          collegeType: '1',
          collegeContact: '0836244123',
        },
        academic: {
          courseS: 'B.Sc',
          courseStream: 'Physics',
          annualFees: 12000,
          totalExpenses: 20000,
          scholarshipAmount: 15000,
          donorName: 'Deshpande Foundation',
          lettersWritten: 2,
          achievement: 'First Class with Distinction',
          percentage: 88.5,
          cetNeetRank: undefined,
        },
        camp: {
          invitedToCamp: 'Yes',
          attendedCamp: 'Yes',
          campCount: 2,
          campPlace: 'Hubballi',
          vdssAttended: 'Yes',
          vdss_Topics: 'Leadership & English',
        },
        bank: {
          accountHolder: 'Payana Student',
          accountNumber: '123456789012',
          ifsc: 'SBIN0000836',
          bankName: 'State Bank of India',
          branch: 'Dharwad Main',
        },
        documents: {
          marksheetFile: {
            file: { uri: 'file://marksheet.pdf', name: 'marksheet.pdf', type: 'application/pdf' },
          },
          selfieFile: {
            file: { uri: 'file://selfie.jpg', name: 'selfie.jpg', type: 'image/jpeg' },
          },
        },
      };

      const payload = preparePayload('renewalPayana', renewalPayanaFormData);
      const keys = formDataKeys(payload);

      expect(keys).toContain('EmailId');
      expect(keys).toContain('PayanaId');
      expect(keys).toContain('StudentName');
      expect(keys).toContain('CourseS');
      expect(keys).toContain('FatherOccupation');
      expect(keys).toContain('AccountHolder');
      expect(keys).toContain('InvitedToCamp');
      expect(keys).toContain('MarksheetFile');
      expect(keys).toContain('SelfieFile');

      const response = await submitApplication('renewalPayana', payload);
      expect(response.success).toBe(true);
      expect(createRenewalPayanaStudent).toHaveBeenCalledWith(payload);
    });

    it('should always append ReferenceSourceOther and optional SQL parameters for puc', () => {
      const mockFormData = buildValidPucFormat11({
        contact: {
          Email: '',
          ContactNumber: '9876543210',
          AlternateNumber: '',
        },
        family: {
          FatherName: 'Test Father',
          MotherName: 'Test Mother',
          FatherOccupation: 1,
          MotherOccupation: 2,
          TotalFamilyMembers: 4,
          FamilyAnnualIncome: 50000,
          CasteCategoryID: 3,
          HouseTypeID: 1,
          ReferenceSourceID: 1,
          ReferenceSourceOther: '',
        },
      });

      const payload = preparePayload('puc', mockFormData);
      const keys = formDataKeys(payload);

      expect(keys).toContain('ReferenceSourceOther');
      expect(keys).toContain('OtherDistrict');
      expect(keys).toContain('Email');
      expect(keys).toContain('AlternateNumber');
      expect(keys).toContain('TotalMarks');
      expect(keys).toContain('HouseVisitLink');
      expect((payload as any).get('ReferenceSourceOther')).toBe('');
      expect((payload as any).get('CasteCategoryID')).toBe('3');
    });

    it('should forward custom ReferenceSourceOther value when Other is selected for puc', () => {
      const mockFormData = buildValidPucFormat11({
        family: {
          FatherName: 'Test Father',
          MotherName: 'Test Mother',
          FatherOccupation: 1,
          MotherOccupation: 2,
          TotalFamilyMembers: 4,
          FamilyAnnualIncome: 50000,
          HouseTypeID: 1,
          ReferenceSourceID: 4,
          ReferenceSourceOther: 'School Teacher',
        },
      });

      const payload = preparePayload('puc', mockFormData);
      expect((payload as any).get('ReferenceSourceID')).toBe('4');
      expect((payload as any).get('ReferenceSourceOther')).toBe('School Teacher');
    });
  });

  describe('PUC-I Upload Limits, Type Guards & Labels', () => {
    it('should allow PUC-I document uploads up to 50 MB and reject over 50 MB', () => {
      const fiftyMb = 50 * 1024 * 1024;
      const tenMb = 10 * 1024 * 1024;
      const fiftyOneMb = 51 * 1024 * 1024;

      expect(
        validatePucUpload(
          { name: 'marks.pdf', type: 'application/pdf', size: tenMb },
          'SSLCMarksCard',
        ).valid,
      ).toBe(true);

      expect(
        validatePucUpload(
          { name: 'marks.pdf', type: 'application/pdf', size: fiftyMb },
          'SSLCMarksCard',
        ).valid,
      ).toBe(true);

      const overLimit = validatePucUpload(
        { name: 'marks.pdf', type: 'application/pdf', size: fiftyOneMb },
        'SSLCMarksCard',
      );
      expect(overLimit.valid).toBe(false);
      expect(overLimit.error).toContain('50MB');
    });

    it('should allow 50 MB PDF uploads across Professional, Semi-Professional, Format 1.1, and shared validators', () => {
      const fiftyMb = 50 * 1024 * 1024;
      const fiftyOneMb = 51 * 1024 * 1024;
      const pdf50 = { uri: 'file://doc.pdf', name: 'doc.pdf', type: 'application/pdf', size: fiftyMb };
      const pdf51 = { uri: 'file://doc.pdf', name: 'doc.pdf', type: 'application/pdf', size: fiftyOneMb };

      expect(validateProfUpload(pdf50, 'MarksSheet12').valid).toBe(true);
      expect(validateProfUpload(pdf51, 'MarksSheet12').valid).toBe(false);

      expect(validateSemiProfUpload(pdf50, 'marksSheet12').valid).toBe(true);
      expect(validateSemiProfUpload(pdf51, 'marksSheet12').valid).toBe(false);

      expect(validateDocumentUpload(pdf50, 'Marks Card').isValid).toBe(true);
      expect(validateDocumentUpload(pdf51, 'Marks Card').isValid).toBe(false);
      expect(validateFileType(pdf50).isValid).toBe(true);

      expect(PROFESSIONAL_UPLOAD_RULES.every((r) => r.maxSize >= fiftyMb)).toBe(true);
      expect(PUC_FORMAT11_UPLOAD_RULES.every((r) => r.maxSize >= fiftyMb)).toBe(true);
      expect(PROFESSIONAL_FORMAT11_UPLOAD_RULES.every((r) => r.maxSize >= fiftyMb)).toBe(true);
    });

    it('should distinguish PUC form data from Professional form data', () => {
      const pucData = buildValidPucFormat11();
      expect(isPUCForm(pucData)).toBe(true);
      expect(isProfessionalForm(pucData)).toBe(false);
    });

    it('should label renewalPuc menu item as Renewal Application', () => {
      expect(APP_TITLES.renewalPuc).toBe('Renewal Application');
      expect(DASHBOARD_MENU_ITEMS.renewalPuc.label).toBe('Renewal Application');
    });
  });
});
