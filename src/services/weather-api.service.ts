import axios from 'axios';
import { config as dotenvConfig } from 'dotenv';
import { WeatherForecast, ForecastItem, MainWeatherData, WeatherCondition, CityInfo, Coordinates } from '../models/weather-forecast.model';
dotenvConfig();

export interface ForecastRequestParams {
    q: string;
    days?: number;
    type?: 'current' | '5day' | '30day';
}

export class WeatherApiService {
    // keep the class lean: use module-level defaults and read API key from env
    constructor() {}

    async getWeather(params: ForecastRequestParams): Promise<WeatherForecast> {
        const type = params.type || '5day';
        let days = params.days || 5;
        if (type === '30day') days = Math.min(days, 10);

        const endpoint = type === 'current' ? 'current.json' : 'forecast.json';

        const BASE_URL = 'https://api.weatherapi.com/v1';
        const response = await axios.get(`${BASE_URL}/${endpoint}`, {
            params: { key: process.env.WEATHER_API_KEY, q: params.q, days, aqi: 'no', alerts: 'no' }
        });
        const data = response.data;

        const forecast: WeatherForecast = {
            cod: '200',
            message: 0,
            cnt: type === 'current' ? 1 : data.forecast.forecastday.length,
            list: (type === 'current' ? [{
                dt: new Date().getTime() / 1000,
                main: {
                    temp: data.current.temp_c,
                    feels_like: data.current.feelslike_c,
                    temp_min: data.current.temp_c,
                    temp_max: data.current.temp_c,
                    pressure: data.current.pressure_mb,
                    humidity: data.current.humidity
                } as MainWeatherData,
                weather: [{
                    id: 0,
                    main: data.current.condition.text,
                    description: data.current.condition.text,
                    icon: data.current.condition.icon
                }] as WeatherCondition[],
                clouds: { all: data.current.cloud },
                wind: { speed: data.current.wind_kph, deg: data.current.wind_degree },
                visibility: data.current.vis_km,
                pop: 0,
                sys: { pod: 'd' },
                dt_txt: new Date().toISOString()
            }] : data.forecast.forecastday.map((day: any) => ({
                dt: new Date(day.date).getTime() / 1000,
                main: {
                    temp: day.day.maxtemp_c,
                    feels_like: day.day.maxtemp_c,
                    temp_min: day.day.mintemp_c,
                    temp_max: day.day.maxtemp_c,
                    pressure: 1013,
                    humidity: 50
                } as MainWeatherData,
                weather: [{ id:0, main: day.day.condition.text, description: day.day.condition.text, icon: '' }] as WeatherCondition[],
                clouds: { all: 0 },
                wind: { speed: 0, deg: 0 },
                visibility: 0,
                pop: day.day.daily_chance_of_rain,
                sys: { pod: 'd' },
                dt_txt: day.date
            }))) as ForecastItem[],
            city: { id:0, name:data.location.name, coord:{lat:data.location.lat, lon:data.location.lon}, country:data.location.country, timezone:0, sunrise:0, sunset:0 } as CityInfo
        };

        return forecast;
    }
}
