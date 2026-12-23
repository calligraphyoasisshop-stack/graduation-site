# Test strategy

The project is a small static catalogue. Keep testing proportional and focus automated tests on behavior that can regress.

## Test levels

### 1. Unit tests

Test pure functions and data validation:
- Product slugs are unique.
- Product category is valid.
- Every product color reference exists.
- Required fields are present.
- WhatsApp URL uses the configured number.
- WhatsApp message includes product name.
- Selected color is included when supplied.
- Message is correctly URL-encoded.
- Missing/invalid WhatsApp number is handled safely.

### 2. Component/page checks

Use the framework's existing test setup if present. Avoid introducing a heavy component testing stack solely for this MVP.

Check:
- Category pages render the expected products.
- Product details render available colors.
- Unknown slugs result in a not-found state.
- Unconfigured social links do not render dead anchors.

### 3. Browser checks

If Playwright or equivalent is already available, verify:
- Homepage navigation.
- Category navigation and product cards.
- Product detail navigation.
- Color selection and selected state.
- WhatsApp href/message content.
- Mobile menu behavior.
- Mobile, tablet, and desktop layouts.
- No console errors or failed local asset requests.

Do not add browser automation if it would materially complicate the project; document manual verification instead.

## TDD workflow

For each testable story:
1. Write a focused failing test (RED).
2. Implement the smallest behavior to pass (GREEN).
3. Refactor while keeping tests green.
4. Run the full relevant test suite and production build.

Never delete or weaken an existing test to get a green result.

## Release checks

- Test suite passes.
- Type checking and lint pass where configured.
- Production build succeeds.
- Local assets resolve.
- Internal links resolve.
- Cloudflare Pages build command/output directory are verified against the repository.
