// Selenium end-to-end tests. They drive a real Chrome browser like a user would.
//   npm test          -> Docker Compose  (http://localhost:8080)
//   npm run test:dev  -> npm run dev     (http://localhost:5173)
//   npm run test:k8s  -> Kubernetes      (http://localhost:30080)
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';
const WAIT = 10000;
const SHOTS = path.join(__dirname, '..', 'screenshots');
const byId = (id) => By.css(`[data-testid="${id}"]`);

let driver;
const find = (locator) => driver.wait(until.elementLocated(locator), WAIT);

async function login(email, password) {
  const emailBox = await find(By.name('email'));
  await emailBox.clear();
  await emailBox.sendKeys(email);
  const passwordBox = await find(By.name('password'));
  await passwordBox.clear();
  await passwordBox.sendKeys(password);
  await (await find(byId('auth-submit'))).click();
}

// React date inputs: set the value the way the browser does, then fire the event.
// Typing into date boxes depends on the computer's language, so it is unreliable.
const setDate = (element, value) => driver.executeScript(`
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(arguments[0], arguments[1]);
  arguments[0].dispatchEvent(new Event('input', { bubbles: true }));`, element, value);

describe(`LabTrack at ${BASE_URL}`, () => {
  before(async () => {
    fs.mkdirSync(SHOTS, { recursive: true });
    const options = new chrome.Options().addArguments('--window-size=1280,900');
    // Stop Chrome's password popups from covering the page during tests
    options.setUserPreferences({
      credentials_enable_service: false,
      'profile.password_manager_enabled': false,
      'profile.password_manager_leak_detection': false,
    });
    if (process.env.HEADLESS === 'true') {
      options.addArguments('--headless=new', '--no-sandbox', '--disable-dev-shm-usage');
    }
    driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  });

  after(async () => { if (driver) await driver.quit(); });

  // Save a screenshot after every test, for the report
  afterEach(async function saveScreenshot() {
    if (!driver) return;
    const name = this.currentTest.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    fs.writeFileSync(path.join(SHOTS, `${name}.png`), await driver.takeScreenshot(), 'base64');
  });

  it('TC1 homepage loads and shows the login form', async () => {
    await driver.get(BASE_URL);
    await find(byId('auth-form'));
    assert.match(await driver.getTitle(), /LabTrack/);
  });

  it('TC2 frontend reaches the backend and the database', async () => {
    const status = await find(byId('system-status'));
    await driver.wait(until.elementTextContains(status, 'Database: connected'), WAIT);
    assert.match(await status.getText(), /Backend: connected/);
  });

  it('TC3 wrong password shows an error', async () => {
    await login('student@labtrack.test', 'wrong-password');
    const error = await find(byId('form-error'));
    assert.equal(await error.getText(), 'Invalid email or password');
  });

  it('TC4 correct login opens the dashboard', async () => {
    await login('student@labtrack.test', 'Student123!');
    const title = await find(byId('dashboard-title'));
    assert.equal(await title.getText(), 'Welcome, Demo Student');
    await find(byId('stats'));
  });

  it('TC5 navigation and search work on the equipment page', async () => {
    await (await find(By.linkText('Equipment'))).click();
    await driver.wait(until.urlContains('/equipment'), WAIT);
    await find(byId('equipment-card'));
    await (await find(byId('search'))).sendKeys('multimeter');
    await driver.wait(async () =>
      (await driver.findElements(byId('equipment-card'))).length === 1, WAIT);
    assert.match(await (await find(byId('equipment-card'))).getText(), /Digital Multimeter/);
  });

  it('TC6 a booking is saved and appears in My bookings', async () => {
    // A random far-future day, so repeated runs do not use up the stock
    const day = new Date(Date.now() + (365 + Math.floor(Math.random() * 9000)) * 86400000)
      .toISOString().slice(0, 10);
    const purpose = `Selenium ${Date.now()}`;

    await (await find(byId('book-button'))).click();
    await find(byId('booking-form'));
    await setDate(await find(By.name('start_date')), day);
    await setDate(await find(By.name('end_date')), day);
    await (await find(By.name('purpose'))).sendKeys(purpose);
    await (await find(byId('booking-submit'))).click();
    await find(byId('booking-success'));

    await (await find(By.linkText('My bookings'))).click();
    const row = await find(By.xpath(`//tr[td[text()="${purpose}"]]`));
    assert.match(await row.getText(), /pending/i);
  });

  it('TC7 logout returns to the login page', async () => {
    await (await find(byId('logout'))).click();
    await find(byId('auth-form'));
    assert.match(await driver.getCurrentUrl(), /\/login$/);
  });
});
