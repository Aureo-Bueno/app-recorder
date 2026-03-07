/// <reference types="cypress" />

// Ignore known hydration mismatch noise in SSR + Cypress instrumentation.
// We only suppress this specific message to avoid hiding real app errors.
Cypress.on("uncaught:exception", (err) => {
  if (
    err.message.includes(
      "Hydration failed because the server rendered HTML didn't match the client",
    )
  ) {
    return false;
  }
});
