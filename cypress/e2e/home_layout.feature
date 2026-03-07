Feature: Recorder home layout
  As a user
  I want to see the core controls
  So that I can start recording with the expected options

  Scenario: Show initial panel without active preview
    Given I open the recorder home page
    Then I should see the main home header
    And I should see recording filters and primary actions
    And I should see zeroed initial stats
    And I should not see preview or recordings in the initial state
