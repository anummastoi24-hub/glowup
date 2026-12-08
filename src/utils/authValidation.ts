export interface AuthValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignIn(email: string, password: string): AuthValidationResult {
  const errors: Record<string, string> = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateSignUp(
  name: string,
  email: string,
  password: string,
  confirmPassword: string,
): AuthValidationResult {
  const errors: Record<string, string> = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  if (!trimmedName) {
    errors.name = 'Full name is required.';
  } else if (trimmedName.length > 80) {
    errors.name = 'Name must be 80 characters or less.';
  }

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateForgotPassword(email: string): AuthValidationResult {
  const errors: Record<string, string> = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Enter your account email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function mapFirebaseAuthError(codeOrMessage: string): {
  message: string;
  isProviderDisabled: boolean;
} {
  if (codeOrMessage.includes('auth/operation-not-allowed')) {
    return {
      message:
        'Email/Password sign-in is not enabled yet in Firebase Authentication. Enable the Email/Password provider in Firebase Console (Authentication -> Sign-in method), or use Google Sign-In below.',
      isProviderDisabled: true,
    };
  }
  if (codeOrMessage.includes('auth/email-already-in-use')) {
    return {
      message: 'An account with this email already exists. Try signing in instead.',
      isProviderDisabled: false,
    };
  }
  if (
    codeOrMessage.includes('auth/invalid-credential') ||
    codeOrMessage.includes('auth/wrong-password') ||
    codeOrMessage.includes('auth/user-not-found')
  ) {
    return {
      message: 'Incorrect email or password. Please check your credentials and try again.',
      isProviderDisabled: false,
    };
  }
  if (codeOrMessage.includes('auth/weak-password')) {
    return {
      message: 'Password is too weak. Use at least 6 characters.',
      isProviderDisabled: false,
    };
  }
  if (codeOrMessage.includes('auth/too-many-requests')) {
    return {
      message: 'Too many attempts. Please wait a moment and try again.',
      isProviderDisabled: false,
    };
  }
  if (codeOrMessage.includes('auth/popup-closed-by-user')) {
    return {
      message: 'Sign-in was canceled before completion.',
      isProviderDisabled: false,
    };
  }
  return {
    message: 'Unable to complete authentication. Please verify your details and try again.',
    isProviderDisabled: false,
  };
}
