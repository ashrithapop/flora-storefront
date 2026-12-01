const { TestEnvironment } = require('jest-environment-jsdom');

/** jsdom, plus browser features it doesn't provide that the apps or React Router need. */
module.exports = class BrowserEnvironment extends TestEnvironment {
  async setup() {
    await super.setup();
    Object.assign(this.global, { TextDecoder, TextEncoder, structuredClone });
  }
};
