/**
 * Test data sets and edge cases for PCAI Authentication and Login Module.
 */
export const testData = {
  login: {
    // Expected UI constants from pcai-frontend-development/src/containers/login/index.jsx
    expectedPageTitle: 'PowerConnect AI',
    defaultHeadline: 'Intelligent Customer Engagement Platform',
    defaultSubHeadline: 'AI-powered conversations. Real-time insights. Seamless utility customer experience.',
    signInHeading: 'Sign in with your account',
    emailPlaceholder: 'Enter your email',
    passwordPlaceholder: 'Enter your password',
    signInButtonText: 'Sign in',
    forgotPasswordText: 'Forgot password?',
    ssoButtonText: 'Sign in with Microsoft',

    // Validation messages
    errors: {
      emailRequired: 'Email is required!',
      passwordRequired: 'Password is required!',
      invalidCredentials: 'Incorrect email or password.',
    },

    // Edge-case email payloads
    invalidEmails: [
      { description: 'Missing @ symbol', value: 'plainaddress.domain.com' },
      { description: 'Missing domain part', value: 'user@' },
      { description: 'Missing username part', value: '@powerconnect.ai' },
      { description: 'Spaces in email', value: 'user name@powerconnect.ai' },
      { description: 'Double @ symbols', value: 'user@@powerconnect.ai' },
      { description: 'Double dots in domain', value: 'user@powerconnect..ai' },
      { description: 'Special characters not allowed', value: 'user#$!@powerconnect.ai' },
    ],

    // Security & Sanitization payloads (SQL Injection & XSS)
    securityPayloads: [
      {
        type: 'SQL Injection',
        email: "' OR '1'='1' --",
        password: "' OR '1'='1' --",
      },
      {
        type: 'SQL Injection Union',
        email: "admin' UNION SELECT null, null, null--",
        password: "password123",
      },
      {
        type: 'XSS Script Tag',
        email: '<script>alert("XSS")</script>@test.com',
        password: '<script>alert("XSS")</script>',
      },
      {
        type: 'XSS Image onerror',
        email: '<img src=x onerror=alert(1)>@test.com',
        password: '<img src=x onerror=alert(1)>',
      },
    ],

    // Whitespace edge cases
    whitespacePayloads: {
      leadingTrailingEmail: '  admin@powerconnect.ai  ',
      spacesOnlyEmail: '     ',
      spacesOnlyPassword: '     ',
    },

    // Boundary edge cases
    boundaryLimits: {
      emailMaxLength: 50, // Defined in fieldLength.email
      superLongEmail: 'a'.repeat(60) + '@example.com',
      superLongPassword: 'P@ssword1' + 'a'.repeat(200),
    },
  },
};
