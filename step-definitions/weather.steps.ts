import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from 'chai';
import { WeatherApiService } from '../src/services/weather-api.service';
import allureReporter, { Status } from '@wdio/allure-reporter';

let cityName: string;
let forecast: any;
let type: 'current' | '5day' | '30day' = '5day';
let isNegative = false;

const weatherService = new WeatherApiService();

Given('I want the {string} weather forecast for {string}', (forecastType: string, city: string) => {
    type = forecastType as 'current' | '5day' | '30day';
    cityName = city;
    isNegative = false;
   // allureReporter.addStep(`Fetching ${type} weather for city: ${cityName}`, {}, 'passed' as Status );
   allureReporter.addStep('Positive test passed');
});

Given('I want to test negative scenario with {string} weather forecast for {string}', (forecastType: string, city: string) => {
    type = forecastType as 'current' | '5day' | '30day';
    cityName = city;
    isNegative = true;
   // allureReporter.addStep(`Attempting negative test: ${type} weather for invalid city: ${cityName}`, {}, 'passed' as Status);
   allureReporter.addStep('Positive test passed');
});

When('I fetch the forecast', async () => {
    try {
        if (!process.env.WEATHER_API_KEY) throw new Error('WEATHER_API_KEY not set in environment');
        forecast = await weatherService.getWeather({ q: cityName, days: type==='30day'?10:5, type });
        allureReporter.addStep('Positive test passed');
       // allureReporter.addStep('API call successful', {}, 'passed' as Status);
    } catch (err:any) {
        forecast = err.response ? err.response.data : { error: err.message };
       // allureReporter.addStep('API call failed', {}, 'failed' as Status);
         allureReporter.addStep('Positive test failed');
    }
});

Then('I should get forecast data', () => {
    if (!isNegative) {
        expect(forecast).to.have.property('list');
        if(type==='current') expect(forecast.list.length).to.equal(1);
        else expect(forecast.list.length).to.be.greaterThan(0);
       // allureReporter.addStep('Positive test passed', {}, 'passed' as Status);
       allureReporter.addStep('Positive test passed');
    } else {
        expect(forecast).to.have.property('error');
       // allureReporter.addStep('Negative test passed', {}, 'passed' as Status);
       allureReporter.addStep('Positive test failed');
    }
});
