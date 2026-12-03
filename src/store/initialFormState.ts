import { SEMI_PROFESSIONAL_UPLOAD_RULES } from '@/forms/semiProfessional/uploads';
import { FormType } from '@/forms/shared/types';
import {
  FormDataUnion,
  NewStudentFormValues,
  PayanaFormValues,
  ProfessionalFormValues,
  PucFormValues,
  SemiProfessionalFormValues,
} from '@/types/forms';

export interface InitialDocumentsMetaItem {
  isUploading: boolean;
  uploaded: boolean;
  error?: string | undefined;
  progress: number;
}

export const PROFESSIONAL_UPLOAD_KEYS = [
  'StudentSelfie',
  'CETNEETRankSheet',
  'DwellingUnitPhoto',
  'MarksSheet12',
  'RequestLetter',
  'HouseVideo',
  'ElectricityBill',
  'IncomeCertificate',
  'RationCard',
] as const;

const createUploadMeta = (): InitialDocumentsMetaItem => ({
  isUploading: false,
  uploaded: false,
  error: undefined,
  progress: 0,
});

const createUploadMap = (keys: readonly string[]): Record<string, InitialDocumentsMetaItem> =>
  keys.reduce((acc, key) => {
    acc[key] = createUploadMeta();
    return acc;
  }, {} as Record<string, InitialDocumentsMetaItem>);

/**
 * Returns fresh schema-aligned initial `formData` and `uploadState` for a form type.
 * Used by `initializeForm`, `resetCurrentStep`, and `resetForm`.
 */
export function buildInitialFormState(formType: FormType): {
  formData: FormDataUnion;
  uploadState: Record<string, InitialDocumentsMetaItem>;
} {
  if (formType === 'professional') {
    return {
      formData: {
        personal: {
          Email: '',
          StudentName: '',
          DateOfBirth: '',
          ContactNumber: '',
          AlternateNumber: '',
          ResidentialAddress: '',
          GoogleMapLink: '',
          AreaTypeID: 0,
          DistrictID: 0,
          OtherDistrict: '',
          GenderID: 0,
          CasteCategoryID: 0,
        },
        family: {
          FatherName: '',
          MotherName: '',
          FatherOccupationID: 0,
          MotherOccupationID: 0,
          FamilyMembers: undefined as any,
          HouseTypeID: 0,
          MonthlyRent: undefined,
          FamilyIncome: undefined as any,
        },
        academic: {
          PUPercentage: undefined as any,
          CETRank: undefined,
          NEETRank: undefined,
          CourseApplying: '',
          CourseStream: '',
        },
        documents: {
          StudentSelfie: undefined,
          CETNEETRankSheet: undefined,
          DwellingUnitPhoto: undefined,
          MarksSheet12: undefined,
          RequestLetter: undefined,
          HouseVideo: undefined,
          ElectricityBill: undefined,
          IncomeCertificate: undefined,
          RationCard: undefined,
        },
      } as unknown as ProfessionalFormValues,
      uploadState: createUploadMap(PROFESSIONAL_UPLOAD_KEYS),
    };
  }

  if (formType === 'semiProfessional') {
    return {
      formData: {
        personal: {
          email: '',
          studentName: '',
          dateOfBirth: '',
          contactNumber: '',
          alternateNumber: '',
          genderID: 0,
          casteCategoryID: 0,
          areaTypeID: 0,
          districtID: 0,
          otherDistrict: '',
          residentialAddress: '',
          googleMapLink: '',
        },
        family: {
          fatherName: '',
          motherName: '',
          fatherOccupationID: 0,
          motherOccupationID: 0,
          familyMembers: undefined as any,
          houseTypeID: 0,
          monthlyRent: undefined,
          familyIncome: undefined as any,
        },
        academic: {
          puPercentage: undefined as any,
          cetRank: undefined,
          ptRank: undefined,
          semiProfessionalCourseID: 0,
          courseApplying: '',
          courseStream: '',
        },
        documents: {
          studentSelfie: undefined,
          cetRankSheet: undefined,
          ptRankSheet: undefined,
          dwellingUnitPhoto: undefined,
          marksSheet12: undefined,
          houseVideo: undefined,
          electricityBill: undefined,
          incomeCertificate: undefined,
          rationCard: undefined,
        },
      } as unknown as SemiProfessionalFormValues,
      uploadState: createUploadMap(SEMI_PROFESSIONAL_UPLOAD_RULES.map((rule) => rule.key)),
    };
  }

  if (formType === 'payana') {
    return {
      formData: {
        guidelines: { guidelinesAccepted: false },
        personal: {
          studentName: '',
          dateOfBirth: '',
          contactNumber: '',
          alternateNumber: '',
          email: '',
          placeID: 0,
          residentialAddress: '',
          currentAddress: '',
          districtID: 0,
          taluka: '',
          pincode: '',
          genderID: 0,
        },
        contact: { contactNumber: '', alternateNumber: '', email: '' },
        address: {
          residentialAddress: '',
          currentAddress: '',
          taluka: '',
          districtID: 0,
          otherDistrict: '',
          pincode: '',
          placeID: 0,
        },
        family: {
          fatherName: '',
          motherName: '',
          fatherOccupationID: undefined,
          motherOccupationID: undefined,
          familyMembers: '' as any,
          familyIncome: '',
          parentBank: '',
          casteCategoryID: 0,
        },
        category: { casteCategoryID: 0, houseTypeID: 0 },
        academic: {
          courseID: 0,
          collegeName: '',
          collegeTypeID: 0,
          collegeCNumber: '',
          courseSA: '',
          courseStream: '',
          annualFees: '',
          totalExpenses: '',
          reference: '',
          studentAchievements: '',
          securedPercentage: '',
        },
        bank: {
          accountHolderName: '',
          bankAccountNo: '',
          ifscCode: '',
          bankName: '',
          branchName: '',
        },
        documents: {
          latestMarksCard: undefined,
          studentPassbookFP: undefined,
          studentPhoto: undefined,
          dwellingUnit: undefined,
          aadhaarCard: undefined,
          houseVisitLink: '',
        },
        agreement: { isAgreed: false },
      } as unknown as PayanaFormValues,
      uploadState: createUploadMap([
        'latestMarksCard',
        'studentPassbookFP',
        'studentPhoto',
        'dwellingUnit',
        'aadhaarCard',
      ]),
    };
  }

  if (formType === 'newStudent') {
    return {
      formData: {
        personal: { studentName: '', dateOfBirth: '', genderID: 0 },
        contact: { contactNumber: '', alternateNumber: '', email: '' },
        address: { address: '', taluka: '', districtID: 0, pincode: '' },
        family: {
          fatherName: '',
          motherName: '',
          fatherOccupationID: 0,
          motherOccupationID: 0,
          familyIncome: '',
          familyMembers: undefined as any,
        },
        category: {
          casteCategoryID: 0,
          areaTypeID: 0,
          houseTypeID: 0,
          monthlyRent: '',
          referenceSourceID: 0,
          referenceSourceOther: '',
        },
        academic: {
          courseID: 0,
          collegeName: '',
          collegeTypeID: 0,
          expectedFees: '',
          securedPercentage: '',
          totalMarks: '',
        },
        documents: {
          sslcMarksCard: undefined,
          studentPhoto: undefined,
          electricityBill: undefined,
          rationCards: undefined,
          incomeCertificate: undefined,
          familyPhoto: undefined,
          houseVideo: undefined,
          houseVisitLink: '',
        },
      } as unknown as NewStudentFormValues,
      uploadState: createUploadMap([
        'sslcMarksCard',
        'studentPhoto',
        'electricityBill',
        'rationCards',
        'incomeCertificate',
        'familyPhoto',
        'houseVideo',
      ]),
    };
  }

  if (formType === 'pucFormat11') {
    return {
      formData: {
        personal: {
          Email: '',
          StudentName: '',
          ContactNumber: '',
          AlternateNumber: '',
          Gender: 0,
          DateOfBirth: '',
          Caste: 0,
          Place: 0,
        },
        address: {
          District: 0,
          OtherDistrict: '',
          Taluk: '',
          ResidentialAddress: '',
          PinCode: '',
        },
        family: {
          FatherOccupation: 0,
          MotherOccupation: 0,
          TotalFamilyMembers: undefined as any,
          FamilyAnnualIncome: undefined as any,
          ParentsBankBalance: undefined as any,
        },
        academic: {
          SSLCPercentage: undefined as any,
          CourseJoined: 0,
          CollegeName: '',
          CollegeType: 0,
          CollegeFees: undefined as any,
          CollegeContactNumber: '',
          Achievement: '',
        },
        bank: {
          AccountHolderName: '',
          AccountNumber: '',
          IFSCCode: '',
          BankName: '',
          BranchName: '',
        },
        documents: {
          StudentSelfie: undefined,
          SSLCMarksCard: undefined,
          FeeReceipts: undefined,
          BankPassbook: undefined,
          AadhaarCard: undefined,
        },
      } as any,
      uploadState: createUploadMap([
        'StudentSelfie',
        'SSLCMarksCard',
        'FeeReceipts',
        'BankPassbook',
        'AadhaarCard',
      ]),
    };
  }

  if (formType === 'professionalFormat11') {
    return {
      formData: {
        personal: {
          StudentName: '',
          Email: '',
          DateOfBirth: '',
          ContactNumber: '',
          AlternateNumber: '',
          Gender: 0,
          Caste: 0,
          District: 0,
          Taluk: '',
          Place: 0,
          Pincode: '',
          ResidentialAddress: '',
        },
        family: {
          FatherOccupation: 0,
          MotherOccupation: 0,
          TotalFamilyMembers: undefined as any,
          FamilyAnnualIncome: undefined as any,
          ParentsBankBalance: undefined as any,
        },
        academic: {
          SecuredPercentage: undefined as any,
          CetNeetRank: '',
          CourseJoined: 0,
          CourseStream: '',
          CollegeName: '',
          CollegeType: 0,
          CollegeFees: undefined as any,
          CollegeContactNumber: '',
        },
        bank: {
          AccountHolderName: '',
          AccountNumber: '',
          IFSCCode: '',
          BankName: '',
          BranchName: '',
        },
        documents: {},
      } as any,
      uploadState: createUploadMap([
        'PucMarksCard',
        'IncomeCertificate',
        'RationCard',
        'ElectricityBill',
        'CollegeID',
        'AdmissionProof',
        'FeeReceipts',
        'ExpenditureCertificate',
        'StudentPhoto',
        'PhotoInFrontOfCollege',
        'DwellingUnitPhoto',
        'CetNeetRankSheet',
        'BankPassbook',
        'AadhaarCard',
        'SelfDeclarationLetter',
      ]),
    };
  }

  if (formType === 'renewalPuc') {
    return {
      formData: {
        personal: {
          email: '',
          applicantName: '',
          vpid: '',
          whatsApp: '',
          alternateNumber: '',
          district: 0,
          taluk: '',
          address: '',
          currentAddress: '',
          otherDistrict: '',
          gender: 'Female',
          dob: '',
        },
        academic: {
          latestResult: '',
          scholarshipAmount: undefined as any,
          donorName: '',
          lettersCount: undefined as any,
          course: '',
          courseYear: '1st Year',
          courseStream: '',
          collegeName: '',
          collegeContact: '',
          collegeType: 'Aided',
          collegeFees: undefined as any,
          totalExpenses: undefined as any,
          achievements: '',
        },
        camp: {
          invitedToCamp: 'No',
          attendedCamp: 'No',
          campCount: undefined as any,
          campPlace: '',
          campDate: '',
          vdssAttended: 'No',
          vdss_Topics: '',
        },
        bank: {
          accountHolderName: '',
          accountNumber: '',
          ifsc: '',
          bankName: '',
          branchName: '',
          parentBankBalance: undefined as any,
        },
        documents: {},
        agreement: { termsAccepted: false },
      } as any,
      uploadState: createUploadMap([
        'marksheet',
        'thankingLetter',
        'thankingVolunteerLetter',
        'passbook',
        'photo',
        'feesReceipt',
        'thankingVideo',
      ]),
    };
  }

  if (formType === 'renewalProfessional') {
    return {
      formData: {
        personal: {
          applicantName: '',
          vpidNumber: '',
          whatsAppNumber: '',
          alternateNumber: '',
          emailID: '',
          district: '',
          otherDistrict: '',
          taluk: '',
          residentialAddress: '',
          gender: 'Female',
        },
        academic: {
          studentAchievement: '',
          latestResultPercentage: undefined as any,
          totalScholarshipAmount: undefined as any,
          donorName: '',
          lettersWrittenToDonor: undefined as any,
          courseStudyingApplying: '',
          currentCourseYear: 1,
          courseStream: '',
          collegeName: '',
          collegeContactNumber: '',
          collegeType: 'Government',
          expectedCollegeFees: undefined as any,
          totalEducationalExpenses: undefined as any,
        },
        bank: {
          accountHolderName: '',
          bankAccountNumber: '',
          bankName: '',
          ifscCode: '',
          bankBranchName: '',
          parentsBankBalance: undefined as any,
        },
        documents: {},
        agreement: { termsAccepted: false },
      } as any,
      uploadState: createUploadMap([
        'latestMarksheetFile',
        'studentPassbookFile',
        'studentSelfieFile',
        'collegeFrontPhotoFile',
        'feesReceiptFile',
        'thankingVolunteerLetterFile',
        'thankingDonorLetterFile',
        'thankingVideoFile',
      ]),
    };
  }

  if (formType === 'renewalPayana') {
    return {
      formData: {
        guidelines: { guidelinesAccepted: false },
        personal: {
          emailId: '',
          district: '',
          otherDistrict: '',
          taluk: '',
          payanaId: '',
          studentName: '',
          dateOfBirth: '',
          residentialAddress: '',
          currentAddress: '',
          primaryNumber: '',
          alternateNumber: '',
          place: '',
          caste: '',
        },
        family: {
          fatherOccupation: '',
          motherOccupation: '',
          otherOccupation: '',
          familyIncome: undefined as any,
          bankBalance: undefined as any,
          collegeName: '',
          collegeType: '',
          collegeContact: '',
        },
        academic: {
          courseS: '',
          courseStream: '',
          annualFees: undefined as any,
          totalExpenses: undefined as any,
          scholarshipAmount: undefined as any,
          donorName: '',
          lettersWritten: undefined,
          achievement: '',
          percentage: undefined as any,
          cetNeetRank: undefined,
        },
        camp: {
          invitedToCamp: 'No',
          attendedCamp: 'No',
          campCount: undefined,
          campPlace: '',
          vdssAttended: 'No',
          vdss_Topics: '',
        },
        bank: {
          accountHolder: '',
          accountNumber: '',
          ifsc: '',
          bankName: '',
          branch: '',
        },
        documents: {},
        agreement: { termsAccepted: false },
      } as any,
      uploadState: createUploadMap([
        'marksheetFile',
        'feesReceiptFile',
        'passbookFile',
        'selfieFile',
        'aadhaarFile',
        'thankingLetterFile',
        'cetNeetRankSheetFile',
      ]),
    };
  }

  // PUC public form (before login)
  return {
    formData: {
      personal: { StudentName: '', DateOfBirth: '', Gender: 0, Caste: 0, Place: 0 },
      contact: { Email: '', ContactNumber: '', AlternateNumber: '' },
      address: { District: 0, OtherDistrict: '', Taluk: '', ResidentialAddress: '' },
      family: {
        FatherOccupation: 0,
        MotherOccupation: 0,
        TotalFamilyMembers: undefined as any,
        FamilyAnnualIncome: undefined as any,
      },
      academic: {
        SSLCPercentage: undefined as any,
        SSLCTotalMarks: undefined as any,
        CourseJoined: 0,
        CollegeName: '',
        CollegeType: 0,
        CollegeFees: undefined as any,
      },
      documents: {
        StudentSelfie: undefined,
        SSLCMarksCard: undefined,
        ElectricityBill: undefined,
        RationCard: undefined,
        DwellingUnitPhoto: undefined,
        HouseVideo: undefined,
        IncomeCertificate: undefined,
      },
    } as unknown as PucFormValues,
    uploadState: createUploadMap([
      'StudentSelfie',
      'SSLCMarksCard',
      'ElectricityBill',
      'RationCard',
      'DwellingUnitPhoto',
      'HouseVideo',
      'IncomeCertificate',
    ]),
  };
}
