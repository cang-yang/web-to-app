async page => {
  await page.route('https://keyboard.test/**', route => route.fulfill({
    contentType: 'text/html',
    body: `<script src="/policy.js"></script><script>installTapKeyboardPolicy()</script>
      <meta name="viewport" content="width=device-width">
      <input id="email" autofocus type="email" inputmode="email">
      <label for="number">Number</label><input id="number" inputmode="numeric">
      <textarea></textarea><div contenteditable><span>Message</span></div>
      <input id="custom" inputmode="none"><button onclick="document.querySelector('textarea').focus()">Search</button>`
  }));
  await page.route('https://keyboard.test/policy.js', route => route.fulfill({
    contentType: 'application/javascript',
    path: 'app/src/main/assets/web_extensions/wta_tap_keyboard/policy.js'
  }));
  await page.goto('https://keyboard.test/start');
  const check = async (selector, mode) => {
    const field = page.locator(selector);
    await field.evaluate(el => el === el.ownerDocument.activeElement || Promise.reject(Error('lost focus')));
    const observed = await field.getAttribute('inputmode');
    if (observed !== mode) throw Error(`${selector}: expected ${mode}, got ${observed}`);
  };
  await page.waitForFunction(() => document.activeElement.id === 'email');
  await check('#email', 'none');
  await page.locator('#email').tap();
  await check('#email', 'email');
  await page.keyboard.type('user@example.com');
  if (await page.locator('#email').inputValue() !== 'user@example.com') throw Error('typing failed');
  await page.getByRole('button', {name:'Search'}).tap();
  await check('textarea', 'none');
  await page.locator('textarea').tap();
  await check('textarea', null);
  await page.locator('#number').focus();
  await check('#number', 'none');
  await page.locator('label').tap();
  await check('#number', 'numeric');
  await page.locator('[contenteditable]').focus();
  await check('[contenteditable]', 'none');
  await page.getByText('Message').tap();
  await check('[contenteditable]', null);
  await page.locator('#custom').tap();
  await check('#custom', 'none');
  await page.evaluate(() => {
    history.pushState({}, '', '/another-channel');
    document.querySelector('#email').click();
    document.querySelector('#email').focus();
  });
  await check('#email', 'none');
  await page.keyboard.type('x');
  if (!(await page.locator('#email').inputValue()).includes('x')) throw Error('hardware input blocked');
  await page.evaluate(() => window.__wtaTapKeyboardPolicy());
  await check('#email', 'email');
  return 'PASS: autofocus, trusted touch, typing, label, script-driven search, rich text, SPA, cleanup';
}
