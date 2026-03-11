import path from 'path';
import * as dotenv from 'dotenv';
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 90_000, // Aumentado a 90s (1.5 min) global del test
  expect: { timeout: 30_000 }, // Aumentado a 30s por defecto para asserts
  reporter: [['list'], ['html', { open: 'never' }], ['allure-playwright', {
    detail: true,
    outputFolder: 'allure-results',
    suiteTitle: false
  }]],
  retries: 1,
  workers: process.env.CI ? 1 : undefined,

  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 30_000,     // Aumentado a 30s para clicks/fills
    navigationTimeout: 60_000,
  },

  projects: [
    // =========================
    // SETUP - Portal Individual
    // =========================
    {
      name: 'setup-portal-individual-GT',
      testMatch: /tests\/setup\/portal-individual\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: process.env.PORTAL_BASE_URL_GT },
    },
    {
      name: 'setup-portal-individual-HN',
      testMatch: /tests\/setup\/portal-individual\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: process.env.PORTAL_BASE_URL_HN },
    },
    {
      name: 'setup-portal-individual-SV',
      testMatch: /tests\/setup\/portal-individual\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: process.env.PORTAL_BASE_URL_SV },
    },

    // =========================
    // SETUP - Portal EXC
    // =========================
    {
      name: 'setup-portal-exc-GT',
      testMatch: /tests\/setup\/portal-exc\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: process.env.PORTAL_BASE_URL_GT },
    },
    {
      name: 'setup-portal-exc-HN',
      testMatch: /tests\/setup\/portal-exc\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: process.env.PORTAL_BASE_URL_HN },
    },
    {
      name: 'setup-portal-exc-SV',
      testMatch: /tests\/setup\/portal-exc\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: process.env.PORTAL_BASE_URL_SV },
    },

    // =========================
    // AUTH - Portal Individual
    // =========================
    {
      name: 'auth-portal-individual-GT',
      testMatch: /tests\/portal-individual\/auth\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PORTAL_BASE_URL_GT,
        // NO storageState aquí, queremos testear login limpio
      },
    },
    {
      name: 'auth-portal-individual-HN',
      testMatch: /tests\/portal-individual\/auth\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PORTAL_BASE_URL_HN,
      },
    },
    {
      name: 'auth-portal-individual-SV',
      testMatch: /tests\/portal-individual\/auth\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PORTAL_BASE_URL_SV,
      },
    },

    // =========================
    // MAIN - Portal Individual
    // =========================
    {
      name: 'portal-individual-GT',
      testMatch: /tests\/e2e\/portal-individual\.(smoke|create-guide\.verify|create-guide\.full)\.spec\.ts/,
      dependencies: ['setup-portal-individual-GT'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PORTAL_BASE_URL_GT,
        storageState: 'storage/portal-individual.GT.json',
      },
    },
    {
      name: 'portal-individual-HN',
      testMatch: /tests\/e2e\/portal-individual\.(smoke|create-guide\.verify|create-guide\.full)\.spec\.ts/,
      dependencies: ['setup-portal-individual-HN'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PORTAL_BASE_URL_HN,
        storageState: 'storage/portal-individual.HN.json',
      },
    },
    {
      name: 'portal-individual-SV',
      testMatch: /tests\/e2e\/portal-individual\.(smoke|create-guide\.verify|create-guide\.full)\.spec\.ts/,
      dependencies: ['setup-portal-individual-SV'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PORTAL_BASE_URL_SV,
        storageState: 'storage/portal-individual.SV.json',
      },
    },

    // =========================
    // MAIN - Portal EXC
    // =========================
    {
      name: 'portal-exc-GT',
      testMatch: /tests\/e2e\/portal-exc\.smoke\.spec\.ts/,
      dependencies: ['setup-portal-exc-GT'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PORTAL_BASE_URL_GT,
        storageState: 'storage/portal-exc.GT.json',
      },
    },
    {
      name: 'portal-exc-HN',
      testMatch: /tests\/e2e\/portal-exc\.smoke\.spec\.ts/,
      dependencies: ['setup-portal-exc-HN'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PORTAL_BASE_URL_HN,
        storageState: 'storage/portal-exc.HN.json',
      },
    },
    {
      name: 'portal-exc-SV',
      testMatch: /tests\/e2e\/portal-exc\.smoke\.spec\.ts/,
      dependencies: ['setup-portal-exc-SV'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.PORTAL_BASE_URL_SV,
        storageState: 'storage/portal-exc.SV.json',
      },
    },
  ],
});