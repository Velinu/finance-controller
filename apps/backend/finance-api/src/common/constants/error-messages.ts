export enum ErrorMessages {
  // Auth
  INVALID_CREDENTIALS = 'Invalid credentials',
  UNAUTHORIZED = 'Unauthorized',

  // Users
  USER_NOT_FOUND = 'User not found',
  USER_EMAIL_NOT_FOUND = 'No user found with the provided email',
  USER_EMAIL_ALREADY_IN_USE = 'Email already in use',

  // transactions
  NO_FILE_UPLOADED = 'No file uploaded',
  FILE_MUST_BE_CSV = 'The file must be a .csv',
}
