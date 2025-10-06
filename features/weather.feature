Feature: Weather Forecasts with Positive and Negative Tests

  Scenario: Fetch current weather for Delhi
    Given I want the "current" weather forecast for "Delhi"
    When I fetch the forecast
    Then I should get forecast data

  Scenario: Fetch 5-day weather forecast for Mumbai
    Given I want the "5day" weather forecast for "Mumbai"
    When I fetch the forecast
    Then I should get forecast data

  Scenario: Fetch 30-day weather forecast for Bangalore (approximate)
    Given I want the "30day" weather forecast for "Bangalore"
    When I fetch the forecast
    Then I should get forecast data

  Scenario: Negative test - current weather for invalid city
    Given I want to test negative scenario with "current" weather forecast for "InvalidCity123"
    When I fetch the forecast
    Then I should get forecast data
1