const fs = require("node:fs");
const path = require("node:path");

// Web3Forms access keys are public browser-side form identifiers.
// Never use this mechanism to expose private API credentials.
function buildFormConfig(accessKey) {
  const key = (accessKey || "").trim();
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(key)) {
    throw new Error("Set WEB3FORMS_ACCESS_KEY to a verified Web3Forms access key before starting the website.");
  }
  return `window.WELIGHT_CONTENT.form.accessKey = ${JSON.stringify(key)};\n`;
}

if (require.main === module) {
  const destination = path.join(__dirname, "..", "assets", "form-config.js");
  // Remove stale configuration if validation fails after the key changes.
  fs.rmSync(destination, { force: true });
  try {
    fs.writeFileSync(destination, buildFormConfig(process.env.WEB3FORMS_ACCESS_KEY));
    console.log("Web3Forms browser configuration generated.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { buildFormConfig };
