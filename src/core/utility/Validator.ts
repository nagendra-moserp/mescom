import {ControlErrorModel} from '../models/BaseScreenModel';

type field =
  | 'name'
  | 'gender'
  | 'email'
  | 'phoneNumber'
  | 'address'
  | 'aadhar'
  | 'dob'
  | 'familyid'
  | 'relationship'
  | 'accountId'
  | null;

export function FieldValidator(
  field: field,
  value: string,
  optional?: boolean,
  emptyValidatorField?: string,
  pattern?: RegExp,
): ControlErrorModel {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
    emptyValidatorField,
  } as any;

  if (emptyValidatorField) {
    return EmptyFieldValidator(emptyValidatorField, value, optional);
  }
  switch (field) {
    case 'name':
      validator = validateName(value, optional, pattern);
      break;

    case 'accountId':
      validator = validateAccountId(value, optional, pattern);
      break;

    case 'gender':
      validator = validateGender(value, optional, pattern);
      break;

    case 'relationship':
      validator = validateRelationship(value, optional, pattern);
      break;

    case 'email':
      validator = validateEmail(value, optional, pattern);
      break;

    case 'phoneNumber':
      validator = validatePhoneNumber(value, optional, pattern);
      break;

    case 'aadhar':
      validator = validateAaadhar(value, optional, pattern);
      break;

    case 'dob':
      validator = validateDOB(value, optional, pattern);
      break;

    case 'address':
      validator = validateAddress(value, optional, pattern);
      break;

    case 'familyid':
      validator = validateFamilyId(value, optional, pattern);
      break;
  }
  return {
    ...validator,
    optional: optional as boolean,
    emptyValidatorField: emptyValidatorField,
  };
}

export function EmptyFieldValidator(
  field: string,
  value: string,
  optional?: boolean,
): ControlErrorModel {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;
  if (emptyValidator(value)) {
    validator = {
      valid: false,
      message: `${field} can't be empty. \n Please enter ${field}.`,
    };
  }
  return {...validator, optional: optional as boolean};
}

function emptyValidator(value: string = ''): boolean {
  return value ? !value.trim().length : true;
}

function validateName(
  value: string,
  optional?: boolean,
  pattern?: RegExp,
): {valid: boolean; message: string} {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;

  if (!optional && emptyValidator(value)) {
    validator = {
      valid: false,
      message: `Name can't be empty. \n Please enter name.`,
    };
  }

  return validator;
}

function validateAccountId(
  value: string,
  optional?: boolean,
  pattern?: RegExp,
): {valid: boolean; message: string} {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;

  if (!optional && emptyValidator(value)) {
    validator = {
      valid: false,
      message: `Account Id can't be empty. \n Please enter Account Id.`,
    };
  }

  return validator;
}

function validateGender(
  value: string,
  optional?: boolean,
  pattern?: RegExp,
): {valid: boolean; message: string} {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;

  if (!optional && emptyValidator(value)) {
    validator = {
      valid: false,
      message: `Gender can't be empty. \n Please select Gender.`,
    };
  }

  return validator;
}

function validateRelationship(
  value: string,
  optional?: boolean,
  pattern?: RegExp,
): {valid: boolean; message: string} {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;

  if (!optional && emptyValidator(value)) {
    validator = {
      valid: false,
      message: `Relationship can't be empty. \n Please select relationship.`,
    };
  }

  return validator;
}

function validatePhoneNumber(
  value: string,
  optional?: boolean,
  pattern: RegExp = /^\d{10}$/,
): {valid: boolean; message: string} {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;

  if (!optional || value) {
    if (emptyValidator(value)) {
      validator = {
        valid: false,
        message: `Phone Number can't be empty. \n Please enter phone number.`,
      };
    } else if (pattern && !pattern.test(value)) {
      validator = {
        valid: false,
        message: `Phone Number is invalid. \n Please enter valid phone number.`,
      };
    }
  }

  return validator;
}

function validateEmail(
  value: string,
  optional?: boolean,
  pattern: RegExp = /\S+@\S+\.\S+/,
): {valid: boolean; message: string} {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;

  if (!optional || value) {
    if (emptyValidator(value)) {
      validator = {
        valid: false,
        message: `Email can't be empty. \n Please enter email.`,
      };
    } else if (pattern && !pattern.test(value)) {
      validator = {
        valid: false,
        message: `Email is invalid. \n Please enter valid email.`,
      };
    }
  }

  return validator;
}

function validateDOB(
  value: string,
  optional?: boolean,
  pattern?: RegExp,
): {valid: boolean; message: string} {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;
  if (!optional || value) {
    if (emptyValidator(value)) {
      validator = {
        valid: false,
        message: `Date can't be empty. \n Please enter date.`,
      };
    } else if (pattern && !pattern.test(value)) {
      validator = {
        valid: false,
        message: `Date is invalid. \n Please enter valid date.`,
      };
    }
  }

  return validator;
}

function validateAaadhar(
  value: string,
  optional?: boolean,
  pattern: RegExp = /^\d{12}$/,
): {valid: boolean; message: string} {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;

  if (!optional || value) {
    if (emptyValidator(value)) {
      validator = {
        valid: false,
        message: `Aadhar can't be empty. \n Please enter aadhar.`,
      };
    } else if (pattern && !pattern.test(value)) {
      validator = {
        valid: false,
        message: `Aadhar is invalid. \n Please enter valid aadhar.`,
      };
    }
  }

  return validator;
}

function validateFamilyId(
  value: string,
  optional?: boolean,
  pattern?: RegExp,
): {valid: boolean; message: string} {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;

  if (!optional || value) {
    if (emptyValidator(value)) {
      validator = {
        valid: false,
        message: `Family Id can't be empty. \n Please enter family id.`,
      };
    } else if (pattern && !pattern.test(value)) {
      validator = {
        valid: false,
        message: `Family Id is invalid. \n Please enter valid family id.`,
      };
    }
  }

  return validator;
}

function validateAddress(
  value: string,
  optional?: boolean,
  pattern?: RegExp,
): {valid: boolean; message: string} {
  let validator: {valid: boolean; message: string} = {
    valid: true,
    optional,
  } as any;

  if (!optional || value) {
    if (emptyValidator(value)) {
      validator = {
        valid: false,
        message: `Address can't be empty. \n Please enter address.`,
      };
    } else if (pattern && !pattern.test(value)) {
      validator = {
        valid: false,
        message: `Address is invalid. \n Please enter valid address.`,
      };
    }
  }

  return validator;
}
