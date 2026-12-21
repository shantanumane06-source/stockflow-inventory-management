# Code0 AI Development Experience

## Project Information

- **Project Name:** StockFlow – Inventory Management System
- **Technology Stack:** MongoDB, Express.js, React.js, Node.js (MERN)
- **Development Tool:** Visual Studio Code
- **AI Assistant:** Code0 VS Code Extension
- **AI Provider:** OpenRouter
- **Assessment:** Software Developer Intern – Frigga Cloud Labs

## Introduction

During the development of StockFlow, I used Code0 to understand backend functionality, review database operations, identify validation improvements, enhance the frontend and improve API error handling.

Instead of accepting every AI-generated recommendation directly, I reviewed the suggestions against the existing implementation and application requirements. Relevant improvements were implemented and committed to the GitHub repository.

---

## Activity 1 – Backend Understanding and Product Creation

### Objective

To understand product creation, schema validation, duplicate SKU prevention and MongoDB transactions.

### Prompt

> Analyze my StockFlow Stage 1 backend repository.
>
> Explain the createProduct function in productController.js, including product validation, duplicate SKU prevention, MongoDB transactions and opening stock records.
>
> Suggest five edge cases for product CRUD testing.
>
> Do not modify any files or read the .env file.

### Related Files

- `server/src/controllers/productController.js`
- `server/src/models/Product.js`
- `server/src/models/StockMovement.js`
- `server/src/routes/productRoutes.js`

### How Code0 Helped

Code0 explained the product creation workflow and the following implementation details:

- Mongoose schema-based validation.
- Duplicate SKU prevention using a unique MongoDB index.
- Automatic SKU uppercase conversion.
- Request field whitelisting.
- MongoDB transaction handling.
- Automatic opening stock movement creation.

It explained that the product and its opening stock record are created within the same transaction. This ensures that both operations succeed together or are rolled back together.

Code0 also suggested testing duplicate SKUs, missing required fields, invalid quantities, nonexistent products and transaction rollback scenarios.

### Independent Review and Verification

The implementation was evaluated against the following requirements:

- Product quantity must not be negative.
- Duplicate SKUs must not be accepted.
- Product creation and opening stock records must remain consistent.
- Normal product updates must not directly modify stock quantity.

Code0 initially provided an uncertain HTTP status for duplicate SKU errors. The correct expected status is HTTP 409 Conflict, as defined by the application's error middleware.

Transaction rollback and concurrent duplicate creation require dedicated runtime tests.

### Changes Made

No source-code modifications were made specifically for this activity because the existing implementation already included the required safeguards.

### Final Outcome

This activity improved my understanding of backend architecture, Mongoose validation, database transactions and inventory consistency. It also helped identify important CRUD testing scenarios.

### Evidence

![Activity 1 – Backend Review](docs/code0-evidence/activity-01-backend-review.png)

---

## Activity 2 – Stock Management and Concurrent Requests

### Objective

To understand stock IN and stock OUT operations and how concurrent requests are handled without allowing negative inventory.

### Prompt

> Explain changeStock step by step. What happens if two users do a stock out for the same product at once?

### Related File

- `server/src/controllers/stockController.js`

### How Code0 Helped

Code0 explained the complete stock movement workflow:

1. Validate the movement type, quantity and reason.
2. Start a MongoDB transaction.
3. Construct a conditional product update filter.
4. Increase or decrease stock using the `$inc` operator.
5. Check whether sufficient inventory is available.
6. Create the corresponding stock movement record.
7. Commit the transaction and return the response.

For stock OUT operations, the controller uses a condition similar to:

```javascript
quantity: { $gte: quantity }
```

This condition ensures that stock is reduced only when sufficient inventory is available.

### Independent Review and Verification

The conditional update and `$inc` operation are important safeguards against negative inventory.

For example, if a product has 10 units available and two users simultaneously request 7 units each, the system must not allow both requests to successfully remove stock.

Code0's explanation of concurrency was simplified. MongoDB transactions may encounter write conflicts, and retryable transaction errors may require transaction retries.

The following scenarios were identified for testing:

| Test Scenario | Expected Result |
|---|---|
| Valid stock IN | Stock quantity increases |
| Valid stock OUT | Stock quantity decreases |
| Excessive stock OUT | Request rejected |
| Zero or negative movement quantity | Request rejected |
| Missing movement reason | Request rejected |
| Concurrent excessive stock OUT | Inventory remains non-negative |

Actual concurrency behavior requires a dedicated runtime test.

### Changes Made

No additional source-code modifications were made specifically for this activity. The existing conditional update and transaction approach was retained.

### Final Outcome

This activity improved my understanding of atomic database updates, concurrency, transaction handling and stock movement consistency.

### Evidence

![Activity 2 – Stock Management](docs/code0-evidence/activity-02-stock-concurrency.png)

---

## Activity 3 – Product Validation and Code Review

### Objective

To identify potential product validation weaknesses and evaluate possible improvements.

### Prompt

> Which invalid inputs could get past the product validation? Suggest a small fix for each.

### Related Files

- `server/src/controllers/productController.js`
- `server/src/models/Product.js`

### How Code0 Helped

Code0 suggested reviewing:

- Unexpected request fields.
- Missing required fields.
- Invalid or fractional quantities.
- Whitespace-only string values.
- Validation before database transactions.

It recommended maintaining Mongoose schema validation while considering additional controller-level checks.

### Independent Review and Verification

The suggestions were evaluated against the existing validation design.

| Code0 Recommendation | Evaluation |
|---|---|
| Reject unexpected fields | Existing field whitelisting already prevents unauthorized fields from being stored |
| Validate missing required fields | Already handled by Mongoose required-field validation |
| Reject fractional quantities | Already covered by the integer validator |
| Reject empty descriptions | Description is optional, so empty values are acceptable |
| Validate before starting transactions | Possible improvement, but not necessarily required |

Some recommendations were alternative implementation approaches rather than actual defects.

Adding unnecessary validation could duplicate existing functionality or introduce restrictions that were not required by the application.

### Changes Made

The existing product validation approach was retained. No product controller or product model changes were included in the final improvement commit.

### Final Outcome

This activity helped me understand the difference between schema validation, input sanitization, field whitelisting and business-rule validation.

It also demonstrated the importance of evaluating AI-generated recommendations before implementing them.

### Evidence

![Activity 3 – Validation Review](docs/code0-evidence/activity-03-validation-review.png)

---

## Activity 4 – Frontend Stock-Out Validation

### Objective

To improve the user experience by preventing stock OUT requests that exceed the available inventory displayed in the application.

### Prompt

> How can I warn the user before they submit a stock out larger than the available quantity? Keep the change small.

### Related Files

- `client/src/components/StockModal.jsx`
- `client/src/services/stockService.js`

### How Code0 Helped

Code0 reviewed the stock movement modal and identified that users received an insufficient-stock error only after submitting the API request.

It suggested adding a client-side validation condition before calling the backend API.

Code0 directly modified `StockModal.jsx` by adding six lines of code.

### Implemented Change

```javascript
// Client-side warning if stock-out exceeds available quantity
if (form.type === 'OUT' && form.quantity > (product.quantity || 0)) {
  setError(`Cannot stock out ${form.quantity}, only ${product.quantity || 0} available`);
  setSaving(false);
  return;
}
```

### Explanation

The condition checks whether:

- The selected operation is stock OUT.
- The requested quantity exceeds the displayed available stock.

When both conditions are true, the application displays an error message, resets the saving state and returns without sending the API request.

### Independent Review and Verification

The Git diff confirms that the validation condition was added before the `changeStock()` API call.

The following scenarios were identified for functional verification:

| Available Stock | Operation | Requested Quantity | Expected Result |
|---:|---|---:|---|
| 50 | OUT | 60 | Display insufficient-stock error |
| 50 | OUT | 50 | Allow submission |
| 50 | OUT | 10 | Allow submission |
| 0 | OUT | 1 | Display insufficient-stock error |
| 50 | IN | 100 | Allow submission |

The frontend validation does not replace backend validation because the actual inventory may change after the product information is loaded.

### Changes Made

- Added client-side stock availability validation.
- Added an informative insufficient-stock error message.
- Reset the saving state when validation fails.
- Prevented excessive stock OUT requests from being submitted through the form.
- Preserved the existing backend stock validation.

### Final Outcome

The frontend improvement was implemented and committed successfully.

The change provides an early validation mechanism and is designed to improve user experience while reducing unnecessary API requests. Browser testing is required to confirm the complete runtime behavior.

**Git Commit:** `42adb09`

### Evidence

![Activity 4 – Frontend Improvement](docs/code0-evidence/activity-04-frontend-fix.png)

---

## Activity 5 – Centralized Error Handling and API Testing

### Objective

To review backend error handling, identify potential HTTP status handling issues and improve API response consistency.

### Prompt

> What errors can this middleware receive, and which status code does each get? Give me one Postman request to trigger each, and point out any case that isn't handled.

### Related File

- `server/src/middleware/errorMiddleware.js`

### How Code0 Helped

Code0 reviewed the centralized error middleware and explained how different errors are converted into HTTP responses.

The review covered:

- Mongoose validation errors.
- Invalid values and casting errors.
- Duplicate SKU errors.
- Insufficient stock errors.
- Unknown API routes.
- Malformed JSON requests.
- Unexpected internal server errors.

Code0 suggested explicitly assigning HTTP status 400 when malformed JSON is received.

### Independent Review

The original middleware initialized the HTTP status using:

```javascript
let status = err.status || 500;
```

Express normally provides HTTP status 400 for JSON parsing errors. Therefore, Code0's suggestion did not necessarily indicate a confirmed existing runtime bug.

However, explicitly assigning the correct status improves clarity and makes the error-handling behavior more defensive.

I also extended the status initialization to support errors that provide `statusCode` instead of `status`.

### Implemented Change 1 – HTTP Status Fallback

Before:

```javascript
let status = err.status || 500;
```

After:

```javascript
let status = err.status || err.statusCode || 500;
```

This improvement allows the middleware to recognize both common HTTP status properties before falling back to status 500.

### Implemented Change 2 – Malformed JSON Handling

Before:

```javascript
} else if (err.type === 'entity.parse.failed') {
  message = 'Request body is not valid JSON';
}
```

After:

```javascript
} else if (err.type === 'entity.parse.failed') {
  status = 400;
  message = 'Request body is not valid JSON';
}
```

This explicitly classifies malformed JSON as a client-side request error rather than relying only on the status provided by the underlying error object.

### API Testing Scenarios

| Test Scenario | Expected HTTP Status |
|---|---|
| Successful product creation | 201 Created |
| Missing required fields | 400 Bad Request |
| Invalid quantity | 400 Bad Request |
| Invalid ObjectId | 400 Bad Request |
| Insufficient stock | 400 Bad Request |
| Malformed JSON | 400 Bad Request |
| Nonexistent product | 404 Not Found |
| Unknown API route | 404 Not Found |
| Duplicate SKU | 409 Conflict |
| Unexpected internal error | 500 Internal Server Error |

Code0's example API requests were also reviewed because some examples omitted the `/api` prefix or used numeric IDs instead of MongoDB ObjectIds.

The test requests must use the actual application endpoints and valid product identifiers.

### Changes Made

- Added support for `err.statusCode`.
- Retained HTTP 500 as the fallback for unexpected errors.
- Explicitly assigned HTTP 400 for malformed JSON.
- Preserved existing duplicate SKU error handling.
- Improved the consistency and clarity of centralized error handling.

### Final Outcome

The middleware improvements were implemented and committed successfully.

The Git diff confirms both changes. Actual Postman response results should be recorded separately after executing the relevant requests.

**Git Commit:** `42adb09`

### Evidence

![Activity 5 – Error Handling](docs/code0-evidence/activity-05-error-handling.png)

---

## Additional Application Improvements

Alongside the Code0-assisted improvements, the final development commit included additional frontend functionality and documentation.

### Dashboard Page

**File:** `client/src/pages/Dashboard.jsx`

Implemented a dashboard displaying:

- Total products.
- Total units in stock.
- Inventory value.
- Low-stock product count.
- Products requiring restocking.
- Recent stock movements.

The dashboard retrieves information from the backend using the `getStats()` service and the reusable `useFetch` hook.

### Stock History Page

**File:** `client/src/pages/StockHistory.jsx`

Implemented a stock movement history page with:

- Stock movement records.
- Pagination.
- Loading indicators.
- Error handling.
- Empty-state messages.

### Application Navigation

**File:** `client/src/App.jsx`

Updated application routing and navigation to include:

- Dashboard.
- Products.
- Add Product.
- Stock History.

The dashboard was configured as the application's default home page.

### Documentation

Added and updated:

- `README.md`
- `CODE0_USAGE.md`

These additional features are documented separately from the five Code0 activities because the available Code0 interaction records do not establish that Code0 implemented them.

---

## Summary of Code0 Activities

| Activity | Development Area | Contribution | Code Modified |
|---|---|---|---|
| 1 | Backend | Product creation and transaction understanding | No |
| 2 | Stock management | Atomic updates and concurrency review | No |
| 3 | Validation | Evaluation of input validation improvements | No |
| 4 | Frontend | Client-side stock OUT validation | Yes |
| 5 | Backend error handling | HTTP status handling improvements | Yes |

---

## Git Commit History

| Commit | Description |
|---|---|
| `7b66bca` | Initial commit |
| `f73bdb5` | Added stock movements, dashboard statistics, Postman collection and documentation |
| `e4f3106` | Added React and Vite frontend |
| `42adb09` | Updated UI, documentation and error middleware status handling |

The final improvement commit contained seven changed files, 149 insertions and four deletions.

---

## Benefits of Using Code0

Code0 supported the development process by:

- Explaining unfamiliar backend implementation details.
- Improving understanding of MongoDB transactions.
- Identifying important inventory consistency requirements.
- Suggesting API edge cases.
- Reviewing validation mechanisms.
- Implementing a focused React frontend improvement.
- Supporting backend error-handling improvements.
- Reducing the effort required to understand and review existing code.

## Limitations Observed

The following limitations were observed during Code0 usage:

- Some suggestions described functionality already implemented.
- Some generated API examples required endpoint and identifier corrections.
- The concurrency explanation required additional technical consideration.
- Not every suggested improvement represented an actual bug.
- Authentication and provider connectivity issues occurred during initial setup.
- AI-generated recommendations required independent review and testing.

## Responsible AI Usage and Independent Verification

Code0 was used as a development assistant rather than a replacement for engineering judgment.

The verification approach includes:

- Reviewing source-code implementation.
- Comparing suggestions against application requirements.
- Rejecting unnecessary or unsuitable recommendations.
- Inspecting Git differences to confirm implemented changes.
- Testing API endpoints using Postman.
- Checking inventory records using MongoDB Atlas.
- Testing frontend workflows in the browser.
- Protecting database credentials and environment configuration.

Implemented changes are distinguished from expected runtime behavior. Tests that have not been executed are not reported as successful.

## Conclusion

Code0 contributed to five development activities throughout the StockFlow project.

Its assistance supported backend understanding, inventory consistency, validation review, frontend improvement and API error handling.

Two activities resulted in committed source-code improvements: client-side stock OUT validation and centralized HTTP status handling.

The experience demonstrated how AI-assisted development can improve productivity while maintaining the importance of independent technical understanding, responsible decision-making, source-code review and software testing.