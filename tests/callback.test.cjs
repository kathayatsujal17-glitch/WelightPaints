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
  html.indexOf("      function resetCallbackCaptcha()"),
  html.indexOf('      const infoModal =')
);

function setup({
  response = { ok: true, success: true },
  key = "test-only",
  valid = true,
  captchaToken = "verified-test-token"
} = {}) {
  const nodes = new Map();
  const captchaResponse = { value: captchaToken };
  let captchaResetCount = 0;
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
    querySelector(selector) {
      return selector === 'textarea[name="h-captcha-response"]' ? captchaResponse : null;
    }
  });
  const node = (id) => {
    if (!nodes.has(id)) nodes.set(id, createNode());
    return nodes.get(id);
  };
  node("clientName").value = '<img src=x onerror="alert(1)">';
  node("clientPhone").value = "555-0100";
  node("clientCity").value = "Whitby";
  node("packageSelect").value = "1 Room";
  node("submitCallbackBtn").textContent = "Send";
  node("callbackSuccess").hidden = true;
  const calls = [];
  const context = vm.createContext({
    cfg: { form: { accessKey: key } },
    brand: { name: "WeLight Paints", phone: "555-0100", email: "test@example.com" },
    currentCity: "Whitby", currentProperty: "Residential Home", currentWindow: "Morning",
    callbackForm: node("callbackForm"), callbackSuccess: node("callbackSuccess"),
    hcaptcha: { reset() { captchaResetCount++; captchaResponse.value = ""; } },
    AbortSignal,
    document: {
      getElementById: node,
      createElement: createNode,
      createTextNode: (text) => ({ textContent: text }),
      querySelectorAll: () => []
    },
    fetch: async (url, options) => {
      calls.push({ url, body: JSON.parse(options.body) });
      if (nextResponse instanceof Error) throw nextResponse;
      return {
        ok: nextResponse.ok,
        json: async () => {
          if (nextResponse.invalidJson) throw new Error("Invalid JSON");
          return { success: nextResponse.success };
        }
      };
    }
  });
  vm.runInContext(handler, context);
  return {
    node, calls, context, captchaResponse,
    setResponse(value) { nextResponse = value; },
    get captchaResetCount() { return captchaResetCount; },
    submit: () => node("callbackForm").listeners.submit({ preventDefault() {} })
  };
}

test("provider-confirmed success shows confirmation and renders customer input as text", async () => {
  const app = setup();
  await app.submit();
  assert.equal(app.calls.length, 1);
  assert.equal(app.calls[0].body.package, "1 Room");
  assert.equal(app.calls[0].body.window, "Morning");
  assert.equal(app.node("callbackForm").hidden, true);
  assert.equal(app.node("callbackSuccess").hidden, false);
  assert.match(app.node("callbackSuccess").innerHTML, /Request sent successfully/);
  assert.doesNotMatch(app.node("callbackSuccess").innerHTML, /<img/);
  assert.equal(app.node("callbackSummary").children[1].children[1].textContent, '<img src=x onerror="alert(1)">');
  assert.equal(app.node("callbackSuccess").focused, true);
  assert.equal(app.calls[0].body["h-captcha-response"], "verified-test-token");
  app.node("newCallbackBtn").listeners.click();
  assert.equal(app.node("callbackForm").hidden, false);
  assert.equal(app.node("callbackSuccess").hidden, true);
  assert.equal(app.context.currentWindow, "ASAP (Same-Day Priority)");
  assert.equal(app.captchaResetCount, 1);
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

test("missing hCaptcha response blocks submission and shows a correction message", async () => {
  const app = setup({ captchaToken: "" });
  await app.submit();
  assert.equal(app.calls.length, 0);
  assert.equal(app.node("formError").hidden, false);
  assert.match(app.node("formError").textContent, /complete the spam protection challenge/i);
  assert.equal(app.node("submitCallbackBtn").disabled, false);
});

test("provider-rejected captcha resets for a fresh token and allows retry", async () => {
  const app = setup({ response: { ok: true, success: false } });
  await app.submit();
  assert.equal(app.calls.length, 1);
  assert.equal(app.calls[0].body["h-captcha-response"], "verified-test-token");
  assert.equal(app.node("callbackForm").hidden, false);
  assert.equal(app.node("callbackSuccess").hidden, true);
  assert.equal(app.node("formError").hidden, false);
  assert.equal(app.node("submitCallbackBtn").disabled, false);
  assert.equal(app.captchaResponse.value, "");
  assert.equal(app.captchaResetCount, 1);

  app.setResponse({ ok: true, success: true });
  app.captchaResponse.value = "fresh-verified-test-token";
  await app.submit();
  assert.equal(app.calls.length, 2);
  assert.equal(app.calls[1].body["h-captcha-response"], "fresh-verified-test-token");
  assert.equal(app.node("callbackForm").hidden, true);
  assert.equal(app.node("callbackSuccess").hidden, false);
});

test("invalid fields, whitespace-only names, honeypot and duplicate submits do not send", async () => {
  for (const mode of ["invalid", "whitespace", "bot", "duplicate"]) {
    const app = setup({ valid: mode !== "invalid" });
    if (mode === "whitespace") app.node("clientName").value = "   ";
    if (mode === "bot") app.node("callbackBotcheck").checked = true;
    if (mode === "duplicate") app.node("submitCallbackBtn").disabled = true;
    await app.submit();
    assert.equal(app.calls.length, 0, mode);
  }
});
