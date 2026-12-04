const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { buildFormConfig } = require("../scripts/configure-form.cjs");

test("runtime form configuration accepts a public form identifier", () => {
  const key = "00000000-0000-0000-0000-000000000000";
  const sandbox = { window: { WELIGHT_CONTENT: { form: { accessKey: "" } } } };
  vm.runInNewContext(buildFormConfig(` ${key} `), sandbox);
  assert.equal(sandbox.window.WELIGHT_CONTENT.form.accessKey, key);
});

test("missing and malformed settings cannot generate a usable form configuration", () => {
  for (const key of [undefined, "", "not-a-key", '"><script>']) {
    assert.throws(() => buildFormConfig(key), /WEB3FORMS_ACCESS_KEY/);
  }
});

const html = fs.readFileSync("index.html", "utf8");
const handler = html.slice(
  html.indexOf('      callbackForm.addEventListener("submit"'),
  html.indexOf('      const infoModal =')
);

function setup({
  response = { ok: true, success: true },
  key = "test-only",
  valid = true
} = {}) {
  const nodes = new Map();
  let nextResponse = response;
  const createNode = () => ({
    hidden: false, disabled: false, checked: false, value: "", textContent: "",
    children: [], listeners: {}, dataset: {},
    classList: { toggle() {} },
    append(...children) { this.children.push(...children); },
    appendChild(child) { this.children.push(child); },
    addEventListener(event, listener) { this.listeners[event] = listener; },
    setAttribute() {}, removeAttribute() {},
    focus() { this.focused = true; },
    reportValidity() { return valid; },
    reset() { this.resetCalled = true; },
    querySelector() { return node("timeOfDay"); }
  });
  const node = (id) => {
    if (!nodes.has(id)) nodes.set(id, createNode());
    return nodes.get(id);
  };
  node("clientFirstName").value = '<img src=x onerror="alert(1)">';
  node("clientLastName").value = "Taylor";
  node("clientEmail").value = "test@example.com";
  node("clientPhone").value = "555-0100";
  node("clientAddress").value = "123 Test Street";
  node("clientCity").value = "Whitby";
  node("clientProvince").value = "Ontario";
  node("clientPostal").value = "L1N 4K2";
  node("projectDetails").value = "Paint the living room walls";
  node("preferredDate").value = "2027-01-15";
  node("timeOfDay").value = "Morning";
  node("submitCallbackBtn").textContent = "Send";
  node("callbackSuccess").hidden = true;
  const calls = [];
  const context = vm.createContext({
    cfg: { form: { accessKey: key } },
    brand: { name: "WeLight Paints", phone: "555-0100", email: "test@example.com" },
    currentCity: "Whitby", currentProperty: "Residential Home",
    callbackForm: node("callbackForm"), callbackSuccess: node("callbackSuccess"),
    AbortSignal,
    URLSearchParams,
    document: {
      getElementById: node,
      createElement: createNode,
      createTextNode: (text) => ({ textContent: text }),
      querySelectorAll: () => []
    },
    fetch: async (url, options) => {
      calls.push({ url, body: Object.fromEntries(new URLSearchParams(options.body)) });
      if (nextResponse instanceof Error) throw nextResponse;
      return {
        ok: nextResponse.ok,
        json: async () => {
          if (nextResponse.invalidJson) throw new Error("Invalid JSON");
          return {
            success: nextResponse.success,
            message: nextResponse.message,
            body: nextResponse.body
          };
        }
      };
    }
  });
  vm.runInContext(handler, context);
  return {
    node, calls, context,
    setResponse(value) { nextResponse = value; },
    submit: () => node("callbackForm").listeners.submit({ preventDefault() {} })
  };
}

test("provider-confirmed success shows confirmation and renders customer input as text", async () => {
  const app = setup();
  await app.submit();
  assert.equal(app.calls.length, 1);
  assert.equal(app.calls[0].body.first_name, '<img src=x onerror="alert(1)">');
  assert.equal(app.calls[0].body.last_name, "Taylor");
  assert.equal(app.calls[0].body.email, "test@example.com");
  assert.equal(app.calls[0].body.address, "123 Test Street");
  assert.equal(app.calls[0].body.city, "Whitby");
  assert.equal(app.calls[0].body.province, "Ontario");
  assert.equal(app.calls[0].body.postal, "L1N 4K2");
  assert.equal(app.calls[0].body.project_details, "Paint the living room walls");
  assert.equal(app.calls[0].body.preferred_date, "2027-01-15");
  assert.equal(app.calls[0].body.time_of_day, "Morning");
  assert.equal(Object.hasOwn(app.calls[0].body, "alternate_date"), false);
  assert.equal(Object.hasOwn(app.calls[0].body, "package"), false);
  assert.equal(Object.hasOwn(app.calls[0].body, "ask_before_execute"), false);
  assert.equal(app.node("callbackForm").hidden, true);
  assert.equal(app.node("callbackSuccess").hidden, false);
  assert.match(app.node("callbackSuccess").innerHTML, /Request sent successfully/);
  assert.doesNotMatch(app.node("callbackSuccess").innerHTML, /<img/);
  assert.equal(app.node("callbackSummary").children[1].children[1].textContent, '<img src=x onerror="alert(1)"> Taylor');
  assert.equal(app.node("callbackSuccess").focused, true);
  assert.equal(Object.hasOwn(app.calls[0].body, "h-captcha-response"), false);
  app.node("newCallbackBtn").listeners.click();
  assert.equal(app.node("callbackForm").hidden, false);
  assert.equal(app.node("callbackSuccess").hidden, true);
  assert.equal(app.node("callbackForm").resetCalled, true);
  assert.equal(app.node("clientFirstName").focused, true);
});

test("optional alternate date is included when provided", async () => {
  const app = setup();
  app.node("alternateDate").value = "2027-01-16";
  await app.submit();
  assert.equal(app.calls[0].body.alternate_date, "2027-01-16");
});

test("every required field rejects empty or whitespace-only values", async () => {
  for (const id of [
    "clientFirstName", "clientLastName", "clientEmail", "clientPhone",
    "clientAddress", "clientCity", "clientProvince", "clientPostal",
    "projectDetails", "preferredDate", "timeOfDay"
  ]) {
    const app = setup();
    app.node(id).value = "";
    await app.submit();
    assert.equal(app.calls.length, 0, id);
    assert.equal(app.node("formError").hidden, false, id);
  }
});

for (const [label, response] of [
  ["provider rejection with HTTP 200", { ok: true, success: false }],
  ["HTTP error", { ok: false, success: false }],
  ["malformed response", { ok: true, invalidJson: true }],
  ["network failure", new Error("network")],
  ["timeout", new DOMException("Timeout", "TimeoutError")]
]) {
  test(`${label} retains the form and allows retry without showing success`, async () => {
    const app = setup({ response });
    await app.submit();
    assert.equal(app.node("callbackForm").hidden, false);
    assert.equal(app.node("callbackSuccess").hidden, true);
    assert.equal(app.node("formError").hidden, false);
    assert.equal(app.node("submitCallbackBtn").disabled, false);
    assert.equal(app.node("submitCallbackBtn").textContent, "Send");
  });
}

test("unconfigured recipient blocks submission to the old inbox", async () => {
  const app = setup({ key: "" });
  await app.submit();
  assert.equal(app.calls.length, 0);
  assert.match(app.node("formError").textContent, /temporarily unavailable/);
});

test("form has no CAPTCHA widget or external CAPTCHA script", () => {
  assert.doesNotMatch(html, /class="h-captcha"|name="h-captcha-response"|js\.hcaptcha\.com|captchaLabel|captchaHelp/i);
});

test("Web3Forms CAPTCHA rejection explains the provider setting to check", async () => {
  const app = setup({
    response: { ok: false, success: false, body: { message: "hCaptcha verification failed" } }
  });
  await app.submit();
  assert.equal(app.node("callbackForm").hidden, false);
  assert.match(app.node("formError").textContent, /Turn off hCaptcha in its form settings/);
  assert.equal(app.node("submitCallbackBtn").disabled, false);
});

test("provider rejection allows retry without a CAPTCHA token", async () => {
  const app = setup({ response: { ok: true, success: false } });
  await app.submit();
  assert.equal(app.calls.length, 1);
  assert.equal(Object.hasOwn(app.calls[0].body, "h-captcha-response"), false);
  assert.equal(app.node("callbackForm").hidden, false);
  assert.equal(app.node("callbackSuccess").hidden, true);
  assert.equal(app.node("formError").hidden, false);
  assert.equal(app.node("submitCallbackBtn").disabled, false);

  app.setResponse({ ok: true, success: true });
  await app.submit();
  assert.equal(app.calls.length, 2);
  assert.equal(Object.hasOwn(app.calls[1].body, "h-captcha-response"), false);
  assert.equal(app.node("callbackForm").hidden, true);
  assert.equal(app.node("callbackSuccess").hidden, false);
});

test("invalid fields, whitespace-only names, honeypot and duplicate submits do not send", async () => {
  for (const mode of ["invalid", "whitespace", "bot", "duplicate"]) {
    const app = setup({ valid: mode !== "invalid" });
    if (mode === "whitespace") app.node("clientFirstName").value = "   ";
    if (mode === "bot") app.node("callbackBotcheck").checked = true;
    if (mode === "duplicate") app.node("submitCallbackBtn").disabled = true;
    await app.submit();
    assert.equal(app.calls.length, 0, mode);
  }
});
