# PowerConnect AI (PCAI) Test Automation Suite

End-to-End Test Automation Framework built with **Playwright**, **TypeScript**, and **Page Object Model (POM)** for PowerConnect AI.

---

## 📁 Repository Structure

```
pcai-testcase/
├── .env.example              # Template for environment variables
├── .env                      # Local environment configuration (credentials, URLs)
├── .gitignore                # Git ignore rules
├── package.json              # Dependencies and test runner scripts
├── tsconfig.json             # TypeScript compiler settings
├── playwright.config.ts      # Playwright runner configuration (browsers, timeouts, reporters)
├── src/
│   ├── pages/
│   │   ├── BasePage.ts       # Common page actions and assertions
│   │   └── LoginPage.ts      # Page Object Model for PCAI Login
│   ├── fixtures/
│   │   └── testFixtures.ts   # Custom Playwright test fixtures
│   └── utils/
│       ├── env.ts            # Type-safe environment variable reader
│       └── testData.ts       # Edge case payloads, XSS/SQLi strings, validation constants
├── tests/
│   └── login.spec.ts         # Module 1: Comprehensive Login Test Suite (16 Edge Cases)
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** >= 18 (Current environment: Node.js v24.14.1)
- **npm** >= 9

### 2. Install Dependencies
```bash
cd pcai-testcase
npm install
npx playwright install chromium
```

### 3. Environment Configuration
Copy `.env.example` to `.env` and update credentials:
```ini
BASE_URL=http://localhost:3000
VALID_USER_EMAIL=admin@powerconnect.ai
VALID_USER_PASSWORD=Admin@123456
INVALID_USER_EMAIL=unregistered.user@powerconnect.ai
INVALID_USER_PASSWORD=WrongPassword@999
HEADLESS=true
```

---

## 🧪 Running the Tests

### Run Login Module (Module 1)
```bash
npm run test:login
```

### Run Login Module in Headed Mode (Watch Browser UI)
```bash
npm run test:login:headed
```

### Run with Playwright UI Mode
```bash
npm run test:ui
```

### View HTML Test Report
```bash
npm run test:report
```

---

## 📋 Module 1: Login Test Cases Summary

| Test Case ID | Category | Description | Edge Case Covered |
| :--- | :--- | :--- | :--- |
| **TC-LOGIN-001** | UI & Rendering | Verify all essential login page elements are visible | Email, password, sign-in button, placeholders, logos |
| **TC-LOGIN-002** | UI & Security | Verify password field is masked by default | Input type attribute is `password` |
| **TC-LOGIN-003** | UI & Usability | Toggle password visibility button (Eye/EyeOff) | Toggles between `text` and `password` on click |
| **TC-LOGIN-004** | Input Boundary | Verify Email input max length boundary | Respects `maxLength="50"` limit |
| **TC-LOGIN-005** | Navigation | Verify Forgot Password link navigation | Clicking redirects to `/forgot` |
| **TC-LOGIN-006** | Form Validation | Submit completely empty form | Shows both "Email is required!" and "Password is required!" |
| **TC-LOGIN-007** | Form Validation | Submit empty email with filled password | Shows only "Email is required!" |
| **TC-LOGIN-008** | Form Validation | Submit filled email with empty password | Shows only "Password is required!" |
| **TC-LOGIN-009** | Form Validation | Submit whitespace-only values | Trims inputs and triggers required validation |
| **TC-LOGIN-010** | Security / Sanitization | SQL Injection and XSS payloads in fields | Inputs sanitized safely; no dialogs or unhandled errors |
| **TC-LOGIN-011** | Negative Auth | Invalid password for valid email | Displays "Incorrect email or password." |
| **TC-LOGIN-012** | Negative Auth | Non-existent / unregistered email | Displays authentication failure message |
| **TC-LOGIN-013** | Negative Auth | Server Error (HTTP 500) during sign in | Displays graceful fallback error message |
| **TC-LOGIN-014** | Usability / Keyboard | Pressing `Enter` key inside password field | Triggers form submission automatically |
| **TC-LOGIN-015** | Happy Path | Successful login with valid credentials | Redirects away from `/login` to `/dashboard` |
| **TC-LOGIN-016** | Session / Routing | Deep-link post-login redirection | Preserves and redirects to intended URL after auth |

---

## 🔄 Development Roadmap
- [x] **Module 1**: Login & Authentication (Completed & Ready for Approval)
- [ ] **Module 2**: Logout
- [ ] **Module 3**: User Creation (User Management)
- [ ] **Module 4**: Password Reset (Forgot Password & Token Reset)
