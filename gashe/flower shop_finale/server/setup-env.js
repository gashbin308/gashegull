"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const examplePath = path.join(root, ".env.example");
const envPath = path.join(root, ".env");
const jwtPlaceholder = "replace-this-with-a-long-random-secret-before-use";
const passwordPlaceholder = "change-this-before-use";

function currentValue(source, name) {
  const match = source.match(new RegExp(`^${name}=(.*)$`, "m"));
  if (!match) return null;
  return match[1].trim().replace(/^(['"])(.*)\1$/, "$2");
}

function setValue(source, name, value) {
  const matcher = new RegExp(`^${name}=.*$`, "m");
  if (matcher.test(source)) return source.replace(matcher, `${name}=${value}`);
  return `${source.trimEnd()}\n${name}=${value}\n`;
}

const template = fs.readFileSync(examplePath, "utf8");
if (!template.includes(jwtPlaceholder) || !template.includes(passwordPlaceholder)) {
  throw new Error(".env.example is missing the expected setup placeholders.");
}

const existed = fs.existsSync(envPath);
let configured = existed ? fs.readFileSync(envPath, "utf8") : template;
let generatedPassword = null;
let changed = false;

const jwtSecret = currentValue(configured, "JWT_SECRET");
if (!jwtSecret || jwtSecret.length < 32 || jwtSecret === jwtPlaceholder) {
  configured = setValue(configured, "JWT_SECRET", crypto.randomBytes(48).toString("base64url"));
  changed = true;
}

const adminPassword = currentValue(configured, "ADMIN_PASSWORD");
if (!adminPassword || adminPassword.length < 9 || adminPassword === passwordPlaceholder) {
  generatedPassword = crypto.randomBytes(18).toString("base64url");
  configured = setValue(configured, "ADMIN_PASSWORD", generatedPassword);
  changed = true;
}

if (changed) {
  fs.writeFileSync(envPath, configured, { flag: existed ? "w" : "wx" });
  console.log(existed ? "Replaced missing/example credentials in .env." : "Created .env with generated credentials.");
  if (generatedPassword) {
    console.log("Admin username: " + (currentValue(configured, "ADMIN_USERNAME") || "admin"));
    console.log(`Admin password: ${generatedPassword}`);
    console.log("The password is also saved in .env; keep it private.");
  }
} else {
  console.log(".env already has valid credentials; keeping the existing settings.");
}
