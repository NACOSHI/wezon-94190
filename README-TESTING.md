# E2E Testing Guide

## Overview
Comprehensive end-to-end tests for WEZON payment flow with CSRF protection using Playwright.

## Setup

Install Playwright browsers:
```bash
npx playwright install
```

## Running Tests

### Run all tests
```bash
npm run test:e2e
```

### Run with UI mode (recommended for development)
```bash
npm run test:e2e:ui
```

### Run in headed mode (see browser)
```bash
npm run test:e2e:headed
```

### Debug mode
```bash
npm run test:e2e:debug
```

### Run specific test file
```bash
npx playwright test e2e/csrf-token.spec.ts
```

### Run specific test
```bash
npx playwright test -g "should generate CSRF token"
```

## Test Coverage

### 1. CSRF Token Protection (`csrf-token.spec.ts`)
- ✅ Token generation on authentication
- ✅ Manual token generation
- ✅ Token validation
- ✅ Invalid token rejection
- ✅ Complete token lifecycle

### 2. Payment Flow (`payment-flow.spec.ts`)
- ✅ Payment initialization with CSRF
- ✅ Mobile money payment processing
- ✅ Payment rejection without CSRF token
- ✅ Transaction tracking in database
- ✅ Transaction fee calculation

### 3. Payment Refund (`payment-refund.spec.ts`)
- ✅ User can refund own payments
- ✅ Prevention of refunding other users' payments
- ✅ Transaction existence validation

### 4. Rate Limiting (`rate-limiting.spec.ts`)
- ✅ CSRF token generation rate limits
- ✅ Payment verification rate limits
- ✅ Rate limit window expiration
- ✅ Per-user rate limit isolation

### 5. Integration Tests (`payment-integration.spec.ts`)
- ✅ Full payment flow with all security checks
- ✅ Payment method selection
- ✅ Payment summary display
- ✅ Error handling
- ✅ Network interruption resilience
- ✅ Analytics event logging

## Test Data

Tests automatically create unique test users with timestamp-based emails:
- CSRF tests: `test-csrf-{timestamp}@wezon.co`
- Payment tests: `test-payment-{timestamp}@wezon.co`
- Refund tests: `test-refund-{timestamp}@wezon.co`
- Rate limit tests: `test-ratelimit-{timestamp}@wezon.co`
- E2E tests: `test-e2e-{timestamp}@wezon.co`

## CI/CD Integration

Tests are configured to run in CI with:
- 2 retries on failure
- HTML reporter for results
- Screenshots on failure
- Trace on first retry

## Debugging Failed Tests

1. **View HTML report**:
```bash
npx playwright show-report
```

2. **Run with trace**:
```bash
npx playwright test --trace on
```

3. **Use Playwright Inspector**:
```bash
npm run test:e2e:debug
```

## Browser Coverage

Tests run on:
- ✅ Desktop Chrome (Chromium)
- ✅ Desktop Firefox
- ✅ Desktop Safari (WebKit)
- ✅ Mobile Chrome (Pixel 5)

## Security Test Matrix

| Feature | Test Coverage | Status |
|---------|--------------|--------|
| CSRF Token Generation | 5 tests | ✅ |
| CSRF Token Validation | 5 tests | ✅ |
| Payment Processing | 5 tests | ✅ |
| Refund Authorization | 3 tests | ✅ |
| Rate Limiting | 4 tests | ✅ |
| E2E Integration | 6 tests | ✅ |
| **Total** | **28 tests** | ✅ |

## Best Practices

1. **Test Isolation**: Each test creates its own user
2. **Cleanup**: Tests don't rely on external state
3. **Timeouts**: Generous timeouts for async operations
4. **Selectors**: Use accessible selectors (roles, labels)
5. **Assertions**: Explicit waits with timeout
6. **Screenshots**: Automatic on failure
7. **Parallel Execution**: Tests run in parallel when possible

## Troubleshooting

### Tests timing out
- Increase timeout in test: `{ timeout: 30000 }`
- Check if dev server is running
- Verify database connectivity

### Authentication failures
- Ensure auto-confirm email is enabled in Supabase
- Check Supabase configuration
- Verify test user creation

### Payment flow failures
- Confirm CSRF token edge function is deployed
- Check edge function logs in Supabase
- Verify rate limiting settings

## Next Steps

After running tests:
1. Review HTML report for detailed results
2. Check screenshots for failed tests
3. Analyze traces for debugging
4. Monitor edge function logs in Lovable Cloud
