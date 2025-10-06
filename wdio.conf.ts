import 'ts-node/register';
import { config as dotenvConfig } from 'dotenv';
dotenvConfig();
import path from 'path';
import fs from 'fs';
import { Status } from '@wdio/allure-reporter';
import { all } from 'axios';
import 'ts-node/register';

// Import WebdriverIO types for global browser
import type { Browser } from 'webdriverio';

// Declare browser as global
declare const browser: any;

export const config = {
    runner: 'local',
    specs: ['./features/**/*.feature'],
    maxInstances: 1,
    logLevel: 'info',
    framework: 'cucumber',
    reporters: [
        'spec',
        ['allure', {
            outputDir: 'allure-results',
            disableWebdriverStepsReporting: false,
            disableWebdriverScreenshotsReporting: false
        }]
    ],
    cucumberOpts: {
        require: ['./step-definitions/**/*.ts'],
        timeout: 60000
    },
    capabilities: [{
        maxInstances: 1,
        browserName: 'chrome',
    }],
    afterStep: async function (step: any, scenario: any, { error }: { error: any }) {
        const allure = require('@wdio/allure-reporter').default as typeof import('@wdio/allure-reporter').default;

        if (error) {
            const baseDir = path.join(process.cwd(), 'screenshots');
            const scenarioName = scenario?.pickle?.name || 'unknown_scenario';
            const scenarioDir = path.join(baseDir, scenarioName.replace(/ /g, '_'));
            if (!fs.existsSync(scenarioDir)) fs.mkdirSync(scenarioDir, { recursive: true });

            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const stepName = (step?.keyword || 'step').toString().replace(/\s+/g, '_');
            const fileName = `${stepName}_${timestamp}.png`;
            const filePath = path.join(scenarioDir, fileName);

            const screenshot = await browser.takeScreenshot();
            fs.writeFileSync(filePath, Buffer.from(screenshot, 'base64'));
            allure.addAttachment('Failure Screenshot', Buffer.from(screenshot, 'base64'), 'image/png');
            //allure.addStep('Step Failed', {}, 'failed' as Status);
            allure.addStep('Positive test failed');
            console.log(`Screenshot saved: ${filePath}`);
        }
    }
};
