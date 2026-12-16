export const ApplicationConstants = {
  SELECT_ALL: 'Select All',
  MIN_LENGTH_USERNAME: 6,
  MAX_LENGTH_USERNAME: 20,
  PATTERN_REQUIRED_CHARS_IN_USERNAME: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',

  MIN_LENGTH_PASSWORD: 8,
  MAX_LENGTH_PASSWORD: 15,
  PATTERN_REQUIRED_CHARS_IN_PASSWORD: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*])[A-Za-z\\d!@#$%^&*. ]{8,}$',
  DISALLOWED_CHARS_IN_PASSWORD: [' ', '#', '(', ')', '-', '_', '+', '{', '}'],
  SCREEN_SIZE_SM: 576,
  PATTERN_REQUIRED_CHARS_IN_NAME: '^(?=.*[a-zA-Z])[a-zA-Z \\-_]+$',
  PATTERN_REQUIRED_CHARS_IN_LOCATION: '^(?=.*[a-zA-Z])[a-zA-Z0-9!@#$%^&*. \\-_]+$',

  PATTERN_PHONE_NUMBER: '^\\+[1-9]{1}[0-9]{1,2}[0-9]{10,14}$',
  PATTERN_ALLOW_OTHER_THAN_SPACE: /^(?!\s+$).+/,

  SAMPLE_TRACKING_SYSTEM_ID: '01234556-89AB-1DEF-8123-456789ABCDEF',
  FORM_TYPE_ID: '01234556-89AB-1DEF-8123-456789ABCDEF',

  SYSTEM_NOTIFICATION_FETCHING_FREQUENCY: 30000,
  NUMBER_OF_TOP_SYSTEM_NOTIFICATIONS_TO_SHOW: 5,

  GLOBAL_NUMERIC_DATE_FORMAT: 'dd/MM/yyyy',
  GLOBAL_DATE_FORMAT: 'dd-MMM-yyyy',
  GLOBAL_DATE_TIME_FORMAT_WITH_MINUTES: 'dd-MMM-yyyy HH:mm',
  GLOBAL_DATE_TIME_FORMAT: 'dd-MMM-yyyy HH:mm:ss',

  REGEX_DASH_DOT_UNDERSCORE_WITH_SPACE: /(?<=[a-zA-Z0-9])[-_.](?=[a-zA-Z0-9])/g,
  REGEX_CAPITALIZE_FIRST_LETTER: /\b\w/g,
  APPLICATIONS_OWNER_EMAILID: 'farukshaikh908@gmail.com',
  REPORT_TYPE_SOURCE_WISE: 'SourceWise',
  REPORT_TYPE_CATEGORY_WISE: 'CategoryWise',
  EMERGENCY_RETURN_REPORT: 'EmergencyReturn',
};

export const ButtonLabels = {
  BTN_SAVE: 'Save',
  BTN_CANCEL: 'Cancel',
  BTN_SUBMIT: 'Submit',
};

export const ApplicationTableConstants = {
  DEFAULT_RECORDS_PER_PAGE: 1000,
  PAGE_SIZE_OPTIONS: [5, 10, 15, 20, 50, 100, 500, 1000, 'Select All'],
};

export const ToasterConfigs = {
  TIMEOUT: 10000,
};

export const OtpConfig = {
  NumberOfOtpDigits: 6,
  OTP_EXPIRES_IN_MINUTES: 2,
  otpMaxTrial: 3,
  LOGIN: 'Login',
  FORGOT_PASSWORD: 'ForgotPassword',
  RESET_PASSWORD: 'ResetPassword',
  REGISTER: 'Register',
  VERIFY_EMAIL: 'VerifyEmail',
};

export const UserConfig = {
  OCCASION_TYPE: 'OccasionTypes',
  RELATION: 'Relations',
  TRANSACTION_CATEGORY: 'TransactionCategories',
  ACCOUNT: 'Accounts',
};

export enum CollectionTabs {
  GALLERY_VIEW = 'Gallery',
  DATA_VIEW = 'Data',
  SUMMARY_VIEW = 'Summary',
  NEWS_VIEW = 'Article in News',
  OWNER_VIEW = 'About Owner',
}

export enum TransactionTabs {
  TRANSACTION_LIST = 'Transaction List',
  TRANSACTION_SUMMARY = 'Transaction Summary',
  BALANCE_SUMMARY = 'Balance Summary',
  TRANSACTION_REPORT = 'Transaction Report',
  CATEGORY_WISE_REPORT = 'Category Wise Report',
  EMERGENCY_RETURN_REPORT = 'Emergency/Return Report',
  MONTHLY_BUDGET = 'Monthly Budget',
}

export enum UserTabs {
  PENDING_USERS = 'Pending Approval',
  ACTIVE_USERS = 'Active Users',
  USER_PERMISSIONS = 'User Permissions',
  SETTINGS = 'Settings',
}

export enum ConfigurationTabs {
  ACCOUNT = 'Accounts',
  OCCASION_TYPE = 'Occasion Types',
  RELATION = 'Relations',
  TRANSACTION_CATEGORY = 'Transaction Categories',
}

export enum PlanTabs {
  FOOD_MENU = 'Food Menu',
  DAILY_ROUTINE = 'Daily Routine',
  MONTHLY_BUDGET = 'Monthly Budget',
  IMPORTANT_CREDENTIALS = 'Important Credentials',
}

export const DdlConfig = {
  OCCASION_TYPES: 'DdlOccasionTypes',
  RELATIONS: 'DdlRelations',
  TRANSACTION_CATEGORY: 'DdlTransactionCategories',
  ACCOUNTS: 'DdlAccounts',
  COUNTRIES: 'DdlCountries',
  COMMON_SUGGESTIONS: 'DdlCommonSuggestions',
  MONTHS: 'DdlMonths',
  COIN_TYPES: 'DdlCoinTypes',
};

export const LocalStorageConstants = {
  IS_LOGGED_IN: 'IsLoggedIn',
  USER: 'user',
  USERID: 'userId',
  USERNAME: 'username',
  EMAILID: 'emailid',
  USER_ROLE_ID: 'loggedInUserRoleId',
  USER_PERMISSIONS: 'UserPermissions',
  OTP_EXPIRES_ON: 'OtpExpiresOn',
  COMMON_SUGGESTION_LIST: 'commonSuggestionList',
  TRANSACTION_CATEGORY: 'TransactionCategories',
};

export const DBConstants = {
  COINTYPE: '899773F6-EC60-4B0B-95F6-5DB190C23F99',
  MONTH: '7E0F0170-7206-48C9-8679-82A111CA45B1',
};
export const ApplicationConstantHtml = {
  DELETE_LABLE: `<a class="dropdown-item btn-link" data-bs-toggle="modal" data-bs-target="#confirmationPopup"><i class="bi bi-trash"></i>&nbsp;Delete</a>`,
  DEACTIVATE_LABLE: `<a class="dropdown-item btn-link" data-bs-toggle="modal" data-bs-target="#confirmationPopup"><i class="bi bi-trash"></i>&nbsp;Deactivate</a>`,
  EDIT_LABLE: `<a class="dropdown-item btn-link" data-bs-toggle="modal" data-bs-target="#detailsPopup"><i class="bi bi-pencil"></i>&nbsp;Edit</a>`,
  VIEW_LABLE: `<a class="dropdown-item btn-link"><i class="bi bi-eye"></i>&nbsp;View</a>`,
  DOWNLOAD_LABLE: `<a class="dropdown-item btn-link"><i class="bi bi-download"></i>&nbsp;Download</a>`,
  UPLOAD_LABLE: `<a class="dropdown-item btn-link"><i class="bi bi-upload"></i>&nbsp;Upload</a>`,
  APPROVE_LABLE: `<a class="dropdown-item btn-link"><i class="bi bi-check2"></i>&nbsp;Approve</a>`,
  REJECT_LABLE: `<a class="dropdown-item btn-link"><i class="bi bi-x-circle"></i>&nbsp;Reject</a>`,
  CONFIG_EDIT_LABLE: `<a class="dropdown-item btn-link" data-bs-toggle="modal" data-bs-target="#configDetailsPopup"><i class="bi bi-pencil"></i>&nbsp;Edit</a>`,
};
export const NavigationURLs = {
  FAMILY_GRAPH: '/home/family-graph',
  LOGIN: '/login',
  SIGNUP: '/sign-up',
  ERROR_PAGE: '/home/unauthorised',
  UNAUTHORIZED_PAGE: '/unauthorised',
  LOGOUT: '/logout',
  CLIENT_LIST: '/home/client',
  ROLE_MODULE_MAPPING: '/home/user-permission',
  PROGRAMS: '/home/program',
  HOME: '/home',
  DAY_LIST: '/home/day',
  FORGOT_PASSWORD: '/forgot-password',
  USER_LIST: '/home/manage-users',
  USER_PROFILE: '/home/my-profile',
  ROUTINE: '/home/routine',
  BUDGET: '/home/budget',
  FOOD_MENU: '/home/food-menu',
  SETTINGS: '/home/settings',
  DOCUMENT: '/home/documents',
  CHANGE_PASSWORD: '/home/change-password',
  NAV_CHAT_PANEL: '/home/nav-chat-panel',
  TRANSACTION_LIST: '/home/transactions',
  OWNER_PROFILE: '/home/owner-profile',
  TRANSACTION_SUMMARY_LIST: '/home/transaction-summary',
  TRANSACTION_BALANCE_LIST: '/home/transaction-balance',
  TRANSACTION_REPORT: '/home/transaction-report',
  CATEGORY_WISE_TRANSACTION_REPORT: '/home/transaction-report-by-category',
  EMERGENCY_RETURN_REPORT: '/home/emergency-return-report',
  REPORT_LIST: '/home/transactions/reports',
  CURRENCY_LIST: '/home/currency-coin',
  NEWS_ARTICLE: '/home/news-article',
  CURRENCY_SUMMARY: '/home/currency-summary',
  CURRENCY_GALLERY: '/home/currency-gallery',
  ALL_NOTIFICATIONS: '/home/notifications',
  OTP_VERIFICATION: '/otp-verification',
  PLANS: '/home/plans',
  CREDENTIALS: '/home/credentials',
  UNDER_DEVELOPMENT: '/site-under-development',
  MOBILE_MENU: '/mobile-menu',
};

export const RoutePath = {
  HOME: 'home',
  CURRENCY_LIST: 'currency-coin',
  NEWS_ARTICLE: 'news-article',
  OWNER_PROFILE: 'owner-profile',
  TRANSACTIONS: 'transactions',
  DAY_LIST: 'day',
  USER_LIST: 'manage-users',
  USER_PERMISSIONS: 'user-permission',
  SETTINGS: 'settings',
  DOCUMENT: 'documents',
  CHANGE_PASSWORD: 'change-password',
  RESET_PASSWORD: 'reset-password',
  FORGOT_PASSWORD: 'forgot-password',
  LOGIN: 'login',
  SIGNUP: 'sign-up',
  LOGOUT: 'logout',
  OTP_VERIFICATION: 'otp-verification',
  EMAIL_VERIFICATION: 'email-verification',
  NOTIFICATIONS: 'notifications',
  UNAUTHORIZED: 'unauthorised',
  ROUTINE: 'routine',
  BUDGET: 'budget',
  FOOD_PICKER: 'food-picker',
  FOOD_MENU: 'food-menu',
  PLANS: 'plans',
  CREDENTIALS: 'credentials',
  UNDER_DEVELOPMENT: 'site-under-development',
  FAMILY_GRAPH: 'family-graph',
  MOBILE_MENU: 'mobile-menu',
};

export const RoutePathTitles = {
  HOME: 'Home',
  CURRENCY_LIST: 'Currency Coin',
  NEWS_ARTICLE: 'News Article',
  OWNER_PROFILE: 'Owner Profile',
  TRANSACTIONS: 'Transactions',
  DAY_LIST: 'Special Occasion Days',
  USER_LIST: 'Manage Users',
  USER_PERMISSIONS: 'User Permission',
  SETTINGS: 'Settings',
  DOCUMENT: 'Documents',
  CHANGE_PASSWORD: 'Change Password',
  RESET_PASSWORD: 'Reset Password',
  FORGOT_PASSWORD: 'Forgot Password',
  LOGIN: 'Login',
  SIGNUP: 'Sign Up',
  LOGOUT: 'Logout',
  OTP_VERIFICATION: 'Verify OTP',
  EMAIL_VERIFICATION: 'Verify Email',
  NOTIFICATIONS: 'Notifications',
  UNAUTHORIZED: 'Unauthorised',
  ROUTINE: 'Routine',
  BUDGET: 'Budget',
  FOOD_PICKER: 'food-picker',
  FOOD_MENU: 'food-menu',
  PLANS: 'Plans',
  CREDENTIALS: 'Credentials',
  UNDER_DEVELOPMENT: 'Site Under Development',
  FAMILY_GRAPH: 'Family Tree',
  MOBILE_MENU: '/mobile-menu',
};

export const Messages = {
  OPERATION_SUCCESS: 'Operation was successful.',
  OPERATION_FAILED: 'Operation failed.',
  REDIRECTING_TO_LOGIN: 'Logged out redirecting to login page.',
  WRONG_PASSWORD: 'Password is wrong.',
  INVALID_CREDENTIALS: 'Invalid user name or password.',
  WRONG_EMAIL: 'Email is wrong.',
  ERROR_IN_FETCH_USER: 'Error in fetching users.',
  ERROR_IN_FETCHING_ROLES: 'Error in fetching roles.',
  ERROR_IN_FETCHING_USER_PROFILE: 'Error in fetching user profile.',
  CLIENTS_FETCHED_SUCCESS: 'clients fetched successfully.',
  ERROR_IN_FETCH_CLIENT: 'Error in fetching clients.',
  TRANSACTIONS_FETCHED_SUCCESS: 'TRANSACTIONS fetched successfully.',
  TRANSACTION_ADDED_SUCCESS: 'Transaction details added successfully.',
  TRANSACTION_UPDATED_SUCCESS: 'Transaction details updated successfully.',
  ERROR_IN_FETCH_TRANSACTION: 'Unable to load transaction data. Please try again later.',
  ERROR_IN_FETCH_ROLE_MODULE_MAPPINGS: 'Error fetching user-permissions',

  ERROR_IN_FETCH_PROGRAM: 'Error fetching programs',

  USER_SAVED: 'User registered successfully.',
  USER_SAVED_FAILED: 'Failed to registered user.',

  CHAT_DELETE_CONFIRMATION: 'Are you sure you want to delete chat between',
  ROLE_MODULE_MAPPING_UPDATED_SUCCESSFULLY: 'user-permission updated successfully',

  EMAIL_VALIDATION_MSG: 'Please enter a valid email address.',

  PASSWORD_MUST_INCLUDE_MSG:
    'Password must include at least one digit, one uppercase letter, one lowercase letter, and one special character(!@#$%^&*).',
  PASSWORD_MUST_NOT_INCLUDE_MSG: "Password must not contain user's firstname or lastname.",

  PASSWORD_RESET_LINK_SENT_MSG: 'If the email is registered, a link has been sent to the provided email address.',
  PASSWORD_LENGTH_MSG: 'Password must be minimum {0} characters long.',
  OLD_NEW_PASSWORD_SAME: 'Current password and new password cannot be the same.',

  PASSWORD_RESET_SUCCESSFULLY: 'Password reset successfully.',
  PASSWORD_CREATED_SUCCESSFULLY: 'Password created successfully.',
  PASSWORD_CREATION_FAILED: 'Password creation failed.',
  PASSWORD_RESET_FAILED: 'Password reset failed.',

  TRANSACTION_NAME_VALIDATION_MSG: 'Name should contain only alphabetic characters.',
  ERROR_IN_FETCH_TRANSACTION_DATA: 'Error fetching transaction data',
  LOCATION_VALIDATION_MSG: 'Please enter a valid location.',
  UNABLE_TO_LOAD_THE_DATA: 'Unable to load the data. Please try again later.',

  NAME_VALIDATION_MSG: 'Name can only contain alphabetic characters, underscores (_), hyphens (-), and spaces.',

  UNABLE_TO_LOAD_TRANSACTIONS: 'Unable to load transaction list',

  DATE_DISMATCHED: 'End Date should be greater than or equal to the Start Date.',
  REQUIRED_MSG: 'This Field is required.',

  INVALID_DATE_FORMAT_MSG: 'Date format is invalid.',
  INVALID_DATE_RANGE_MSG: 'Selected Date is invalid.',

  DOCUMENTS_FETCHED_SUCCESS: 'Documents fetched successfully.',
  DOCUMENT_ADDED_SUCCESS: 'Document details added successfully.',
  DOCUMENT_UPDATED_SUCCESS: 'Document details updated successfully.',
  ERROR_IN_FETCH_DOCUMENT: 'Unable to load document data. Please try again later.',

  DOCUMENT_NAME_VALIDATION_MSG: 'Document Name can only contain alphabetic characters, underscores (_), hyphens (-), and spaces.',
  ERROR_IN_FETCH_DOCUMENT_DATA: 'Error fetching document data',
  ERROR_IN_LOAD_DOCUMENTS: 'Unable to load document list',

  REPORTS_FETCHED_SUCCESS: 'Reports fetched successfully.',
  REPORT_ADDED_SUCCESS: 'Report details added successfully.',
  REPORT_UPDATED_SUCCESS: 'Report details updated successfully.',
  ERROR_IN_FETCH_REPORT: 'Unable to load report data. Please try again later.',

  REPORT_NAME_VALIDATION_MSG: 'Report Name can only contain alphabetic characters, underscores (_), hyphens (-), and spaces.',
  ERROR_IN_FETCH_REPORT_DATA: 'Error fetching report data',
  ERROR_IN_LOAD_REPORTS: 'Unable to load report list',
  UNIQUE_NAME_VALIDATION_MSG: 'This Transaction Name already exists. Please enter a unique name.',
  ERROR_IN_LOAD_LIMS_DATA: 'Unable to load data. Please try again or contact support.',

  DOWNLOAD_SUCCESS: 'File downloaded successfully.',
  DOWNLOAD_ERROR: 'An error occurred while downloading the file. Please try again.',
  DOWNLOAD_NOT_FOUND: 'Document not found.',
  DOWNLOAD_SERVER_ERROR: 'Server error: Unable to download the document. Please try again later.',
  DOWNLOAD_UNEXPECTED_ERROR: 'An unexpected error occurred while downloading the document.',

  DOCUMENT_SUBMISSION_SUCCESS: 'Document created successfully.',
  DOCUMENT_SUBMISSION_BAD_REQUEST: 'Bad request: Please check your form inputs.',
  DOCUMENT_SUBMISSION_UNAUTHORIZED: 'Unauthorized: Please log in to continue.',
  DOCUMENT_SUBMISSION_SERVER_ERROR: 'Server error: Please try again later.',
  DOCUMENT_SUBMISSION_UNEXPECTED_ERROR: 'An unexpected error occurred. Please try again.',

  ROLE_ACCESS_FETCH_NOT_FOUND: 'Role access data not found.',
  ROLE_ACCESS_FETCH_SERVER_ERROR: 'Server error: Unable to fetch role access data. Please try again later.',
  ROLE_ACCESS_FETCH_UNEXPECTED_ERROR: 'An unexpected error occurred while fetching role access data.',

  SAMPLE_FORM_IDENTIFIER_FETCH_SERVER_ERROR: 'Server error: Unable to fetch sample form identifiers. Please try again later.',
  SAMPLE_FORM_IDENTIFIER_FETCH_UNEXPECTED_ERROR: 'An unexpected error occurred while fetching sample form identifiers.',

  REMOVE_DOCUMENT_BAD_REQUEST: 'Bad request: Unable to process your request.',
  REMOVE_DOCUMENT_UNAUTHORIZED: 'Unauthorized: Please log in to continue.',
  REMOVE_DOCUMENT_SERVER_ERROR: 'Server error: Unable to remove document access.',
  REMOVE_DOCUMENT_UNEXPECTED_ERROR: 'An unexpected error occurred. Please try again.',

  USER_DEACTIVATED_SUCCESS: 'User deactivated successfully.',
  USER_REACTIVATED_SUCCESS: 'User reactivated successfully.',
  ERROR_IN_DEACTIVATING_USER: 'Error in deactivating user.',

  USER_TRANSACTION_ASSOCIATION_EXISTS:
    "Can't add the transaction representative, as the transaction representative is added to the other transaction.",

  SAVE_AS_DRAFT_CONFIRMATION_MSG: 'Are you sure you want to save this as a draft and close on this step?',
  DEACTIVATE_USER_BY_ADMIN: 'This user cannot be added as they have been deactivated by the Platform Admin.',
};

export const ApplicationModules = {
  TRANSACTIONS: 'Transactions',
  DAY: 'Occasions',
  COIN_NOTE_COLLECTION: 'Coins/Notes',
  USERS: 'Users',
  DOCUMENT: 'Documents',
  USER_PERMISSIONS: 'userPermissions',
  SETTINGS: 'Settings',
  PENDING_USERS: 'PendingUsers',
  ACCOUNTS: 'Accounts',
  ACTIVE_USERS: 'ActiveUsers',
  OCCASION_TYPES: 'OccasionTypes',
  RELATIONS: 'Relations',
  TRANSACTION_CATEGORIES: 'TransactionCategories',
  FOOD_MENU: 'FoodMenu',
  DAILY_ROUTINE: 'DailyRoutine',
  MONTHLY_BUDGET: 'MonthlyBudget',
  CREDENTIALS: 'Credentials',
  FAMILY: 'Family',
  ROLE: 'Role',
};

export const ActionConstant = {
  ADD: 'ADD',
  EDIT: 'EDIT',
  DELETE: 'DELETE',
  VIEW: 'VIEW',
  DOWNLOAD: 'DOWNLOAD',
  UPLOAD: 'UPLOAD',
  APPROVE: 'APPROVE',
};

export const ApplicationRoles = {
  Platform_Admin: 'Platform Admin',
  Finance_User: 'Finance User',
  Sample_Management_User: 'Sample Management User',
  External_Transaction: 'External Transaction',
  SUPER_ADMIN: 'Super Admin',
};

// Generic UI strings for consistent labels across components
export const UIStrings = {
  COLUMN_TITLES: {
    NAME: 'Name',
    EMAIL: 'Email Id',
    MOBILE_NUMBER: 'Mobile Number',
    ROLE: 'Role',
    STATUS: 'Status',
    DESCRIPTION: 'Description',
    DISPLAY_ORDER: 'Display Order',
    ACCOUNT_NAME: 'Account Name',
    TRANSACTION_CATEGORY_NAME: 'Transaction Sub Category Name',
    OCCASION_TYPE_NAME: 'OccasionType Name',
    RELATION_TYPE_NAME: 'RelationType Name',
    COIN_NOTE_NAME: 'Coin/Note Name',
    COUNTRY: 'Country',
    REAL_VALUE: 'Real Value',
    INDIAN_VALUE: 'Indian Value',
    OTHER_DETAILS: 'Other details',
    PIC: 'Pic',
    CURRENCY: 'Currency',
    COINS: 'Coins',
    NOTES: 'Notes',
    TOTAL: 'Total',
  },
  COMMON: {
    NO_DATA: 'No Data Exists.',
    VIEW_ALL: 'View All',
    CONFIRMATION: 'Confirmation',
  },
  LOADERS: {
    LOADING_CURRENCY_DATA: 'Loading currency data...',
    LOADING_CURRENCY_SUMMARY: 'Loading currency summary...',
    LOADING_FOOD_MENU: 'Loading data for food menu...',
    LOADING_BUDGET: 'Loading data for monthly budget...',
    LOADING_CREDENTIAL: 'Loading data for credentials...',
    LOADING_DAILY_ROUTINE: 'Loading data for daily routine...',
    LOADING_MONTHLY_BUDGET: 'Loading data for monthly budget...',
    LOADING_SINGLE_DOCUMENT: 'Loading single document...',
    LOADING_DOCUMENTS: 'Loading documents...',
  },
};
