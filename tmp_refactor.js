const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, 'src', 'app');
const langDir = path.join(appDir, '[lang]');
const countryDir = path.join(appDir, '[country]');
const destLangDir = path.join(countryDir, '[lang]');

if (fs.existsSync(langDir)) {
    fs.mkdirSync(countryDir, { recursive: true });
    // Move the entire [lang] folder into [country]/[lang]
    fs.renameSync(langDir, destLangDir);
    console.log("Successfully moved [lang] to [country]/[lang]");
} else if (fs.existsSync(destLangDir)) {
    console.log("Already moved [lang] to [country]/[lang]");
} else {
    console.log("Source directory not found!");
}
