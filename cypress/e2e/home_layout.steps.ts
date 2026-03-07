/// <reference types="cypress" />

import { Given, Then } from "@badeball/cypress-cucumber-preprocessor";

const statCard = (label: string) =>
  cy.contains("div.text-xs.uppercase", new RegExp(`^${label}$`, "i")).closest(
    "div.rounded-xl",
  );

Given("I open the recorder home page", () => {
  cy.visit("/");
});

Then("I should see the main home header", () => {
  cy.contains("Screen and Camera Recorder").should("be.visible");
  cy.contains("a,button", "Como funciona").should("be.visible");
});

Then("I should see recording filters and primary actions", () => {
  cy.contains("label", "Microfone").within(() => cy.get("select").should("be.visible"));
  cy.contains("label", "Resolução").within(() => cy.get("select").should("be.visible"));
  cy.contains("label", "FPS").within(() => cy.get("select").should("be.visible"));
  cy.contains("label", "Bitrate").within(() => cy.get("select").should("be.visible"));

  cy.contains("button", "Start Recording").should("be.visible");
  cy.contains("button", "Preview").should("be.visible");
  cy.contains("button", "Pause").should("be.visible");
  cy.contains("button", "Trocar tela").should("be.visible");
});

Then("I should see zeroed initial stats", () => {
  statCard("Tempo").should("contain.text", "0:00");
  statCard("Tamanho").should("contain.text", "0 B");
  statCard("Resolução").should("contain.text", "—");
  statCard("FPS").should("contain.text", "—");
});

Then("I should not see preview or recordings in the initial state", () => {
  cy.contains("Preview ao vivo").should("not.exist");
  cy.contains("h3", "Recordings").should("not.exist");
});
