# GitHub Actions Workflows

## E2E Tests Workflow

The `e2e-tests.yml` workflow automatically runs end-to-end tests using Playwright.

### Triggers
- **Pull Requests**: Runs on PRs targeting `main` or `develop` branches
- **Push to Main**: Runs on direct pushes to `main` branch
- **Manual**: Can be triggered manually via "Actions" tab → "Run workflow"

### Jobs

#### 1. **test** (Main Test Job)
- Runs all E2E tests in default configuration
- Tests payment flow, CSRF protection, rate limiting, and refunds
- Uploads test reports and screenshots on completion

#### 2. **test-matrix** (Multi-Browser Testing)
- Runs tests across Chromium, Firefox, and WebKit
- Ensures cross-browser compatibility
- Each browser runs in parallel for faster feedback

### Required Secrets

Add these secrets in your GitHub repository settings (Settings → Secrets and variables → Actions):

- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

### Viewing Test Results

1. Go to the "Actions" tab in your GitHub repository
2. Click on the workflow run
3. Download artifacts:
   - `playwright-report`: Full HTML report with test details
   - `test-results`: Screenshots and traces for failed tests

### Local Testing

Before pushing, run tests locally:

```bash
# Run all tests
npm run test:e2e

# Run with UI mode
npm run test:e2e:ui

# Run in headed mode (see browser)
npm run test:e2e:headed

# Debug a specific test
npm run test:e2e:debug
```

### Test Coverage

- ✅ CSRF token generation and validation
- ✅ Payment flow with multiple providers
- ✅ Payment refund with ownership verification
- ✅ Rate limiting protection
- ✅ Error handling and network interruptions
- ✅ Analytics event tracking
- ✅ Mobile payment methods

### Troubleshooting

**Tests failing in CI but passing locally?**
- Check environment variables are set correctly
- Ensure Supabase project is accessible from GitHub Actions
- Review uploaded artifacts for screenshots and error details

**Timeout errors?**
- Adjust timeout in `playwright.config.ts`
- Check if test environment has sufficient resources

**Browser installation issues?**
- Ensure `npx playwright install --with-deps` is run
- Check Node.js version compatibility (v20 required)
