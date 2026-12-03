async page => {
  await page.route('https://discord.com/**', route => {
    if (route.request().url() === 'https://discord.com/plugin') return route.fulfill({
      path:'app/src/main/assets/site_layouts/discord-phone.js', contentType:'text/plain'
    });
    return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="zh"><meta name="viewport" content="width=device-width,initial-scale=1">
      <style>*{box-sizing:border-box}body{margin:0}.base_mock{display:grid;height:100dvh;grid-template-columns:[start] 72px [guildsEnd] 210px [channelsEnd] 1fr [end];grid-template-rows:[top] 28px [titleBarEnd] 0 [noticeEnd] 1fr [end]}.sidebar_mock{display:grid;grid-area:titleBarEnd/start/end/channelsEnd;background:#eee}.page_mock{grid-area:noticeEnd/channelsEnd/end/end;display:flex;min-width:420px;position:relative}.chat_mock{position:relative;flex:1;min-width:420px}.avatar_demo{width:36px;height:36px;border-radius:50%;background:green}.channelTextArea_mock{position:absolute;bottom:0;width:100%}.positionLayer_mock{position:absolute;left:40px;top:65px}.positionContainer_mock{width:540px;height:550px;background:#ddd}.threadPane_mock{min-width:480px;width:480px}.threadPane_mock[hidden]{display:none}button,a,input{font:inherit}</style>
      <div id="app-mount"><div class="base_mock"><aside class="sidebar_mock"><div class="sidebarList_mock"><a href="/channels/1/2">forum</a></div></aside>
      <main class="page_mock"><div class="chat_mock"><button id="post">Post</button>
      <div data-list-id="chat-messages"><div id="chat-messages-1"><div class="avatar_demo"></div><div id="message-content-1">Hello</div></div></div>
      <form class="channelTextArea_mock"><input aria-label="message"><button type="button" id="apps">Apps</button></form></div></main></div></div>
      <script>
      const app=document.querySelector('#app-mount'),chat=document.querySelector('.chat_mock');
      document.querySelector('a').onclick=e=>{e.preventDefault();history.pushState({},'','/channels/1/2');document.querySelector('#message-content-1').textContent='Channel 2'};
      post.onclick=()=>{chat.classList.add('threadSidebarOpen_mock');const t=document.createElement('section');t.className='threadPane_mock';t.innerHTML='<button>Close thread</button><div data-list-id="chat-messages">Post body</div>';chat.after(t);t.firstChild.onclick=()=>{t.remove();chat.classList.remove('threadSidebarOpen_mock')}};
      apps.onclick=()=>{const n=document.createElement('section');n.className='positionLayer_mock';n.innerHTML='<div class="positionContainer_mock"><input placeholder="搜索 APP 和命令"><button>Close apps</button></div>';app.append(n);n.querySelector('button').onclick=()=>n.remove()};
      </script></html>`});
  });
  await page.goto('https://discord.com/channels/1/1');
  const script = await page.evaluate(async () => {
    return (await fetch('/plugin')).text();
  });
  await page.addScriptTag({content:script});
  const bounds = async selector => {
    const b = await page.locator(selector).boundingBox();
    if (!b || b.x < -1 || b.x+b.width > (await page.evaluate(()=>innerWidth))+1) throw Error(`Clipped ${selector}: ${JSON.stringify(b)}`);
  };
  for (const w of [320,390,430]) {
    await page.setViewportSize({width:w,height:820});
    await page.locator('.wta-channel-switch').waitFor();
    await bounds('.avatar_demo'); await bounds('form');
    await page.locator('.wta-channel-switch').click();
    await page.locator('aside a').click();
    await page.locator('aside').waitFor({state:'hidden'});
    await page.locator('#post').click(); await page.locator('[data-wta-thread-pane]').waitFor();
    await bounds('.threadPane_mock'); await page.getByText('Close thread').click();
    await page.locator('#apps').click(); await page.locator('[data-wta-app-sheet]').waitFor();
    await bounds('.positionLayer_mock'); await bounds('[placeholder]'); await bounds('.positionContainer_mock');
    await page.setViewportSize({width:w,height:420}); await bounds('.positionLayer_mock');
    await page.getByText('Close apps').click();
  }
  await page.setViewportSize({width:1100,height:820});
  await page.locator('.wta-channel-switch').waitFor({state:'detached'});
  await page.locator('aside').waitFor(); await bounds('.page_mock');
  await page.setViewportSize({width:390,height:820});
  await page.locator('.wta-channel-switch').waitFor();
  await page.evaluate(()=>{history.pushState({},'', '/login');window.dispatchEvent(new PopStateEvent('popstate'))});
  await page.locator('.wta-channel-switch').waitFor({state:'detached'});
  if (await page.locator('[data-wta-discord-phone],[data-wta-phone-base],[data-wta-app-sheet]').count()) throw Error('Leaked mobile layout outside channels');
  return 'PASS: 320/390/430px channel navigation, avatar, composer, thread open/close, launcher open/close, shorter viewport; desktop and login unaffected';
}
