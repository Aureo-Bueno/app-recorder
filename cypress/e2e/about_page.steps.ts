/// <reference types="cypress" />

import { Given, Then, When } from "@badeball/cypress-cucumber-preprocessor";

Given("I open the home page to access about page", () => {
  cy.visit("/");
});

When(
  "I navigate to the about page from the {string} button",
  (buttonLabel: string) => {
    cy.contains("a,button", buttonLabel).first().click();
  },
);

Then("I should see the updated about page sections", () => {
  cy.url().should("include", "/about");

  cy.contains("h2", "Finalidade").should("be.visible");
  cy.contains("h2", "Fluxo de uso").should("be.visible");
  cy.contains("h2", "Novas funcionalidades").should("be.visible");
  cy.contains("h2", "Observações rápidas").should("be.visible");

  cy.contains(
    "Escolha microfone, resolução, FPS e bitrate no painel de configurações.",
  ).should("be.visible");
  cy.contains("Seleção de microfone por dropdown").should("be.visible");
  cy.contains("Botão “Preview” dedicado").should("be.visible");
});
