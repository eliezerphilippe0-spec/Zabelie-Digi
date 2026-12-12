const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({ testDir: "./e2e", testMatch: /parcours-physique-studio-creatif/, timeout: 90000, workers: 1, reporter: "list",
use: { baseURL: "http://127.0.0.1:3061", launchOptions: { executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" } } });
