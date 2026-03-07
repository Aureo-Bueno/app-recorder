Feature: About page
  As an app visitor
  I want to open the "Como funciona" page
  So that I can validate the current feature documentation

  Scenario: Navigate to the about page and validate sections
    Given I open the home page to access about page
    When I navigate to the about page from the "Como funciona" button
    Then I should see the updated about page sections
