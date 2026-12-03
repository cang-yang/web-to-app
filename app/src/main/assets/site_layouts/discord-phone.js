(() => {
  if (self !== top || !['discord.com','ptb.discord.com','canary.discord.com'].includes(location.hostname)) return;
  if (document.getElementById('wta-discord-phone-css')) return;
  const token = name => `:is([class^="${name}_"],[class*=" ${name}_"])`;
  const root = 'html[data-wta-discord-phone]';
  const css = document.createElement('style');
  css.id = 'wta-discord-phone-css';
  css.textContent = `
    ${root} #app-mount, ${root} #app-mount ${token('appAsidePanelWrapper')},
    ${root} [data-wta-phone-base], ${root} #app-mount ${token('chat')},
    ${root} #app-mount ${token('chatContent')} { min-inline-size:0!important; max-inline-size:100%!important }
    ${root} #app-mount { --custom-app-launcher-width:100vw; }
    ${root} [data-wta-phone-base] {
      grid-template-columns:[start] 0 [guildsEnd] 0 [channelsEnd] minmax(0,1fr) [end]!important;
      grid-template-rows:[nav] auto [top] var(--custom-app-top-bar-height,32px) [titleBarEnd] min-content [noticeEnd] minmax(0,1fr) [end]!important;
    }
    ${root} [data-wta-phone-base] [data-wta-phone-sidebar] { display:none!important }
    ${root} [data-wta-phone-base][data-wta-nav-open] {
      grid-template-columns:[start] min-content [guildsEnd] minmax(0,1fr) [channelsEnd] 0 [end]!important;
    }
    ${root} [data-wta-nav-open] [data-wta-phone-sidebar] { display:grid!important; visibility:visible!important; inline-size:100%!important }
    ${root} [data-wta-nav-open] ${token('sidebarList')} { inline-size:100%!important }
    ${root} [data-wta-nav-open] [data-wta-phone-page] { visibility:hidden; pointer-events:none }
    ${root} [data-wta-phone-base] > .wta-channel-switch {
      grid-area:nav / start / top / end; position:relative; z-index:1; min-height:44px; width:100%;
      text-align:start; padding:0 16px; border:0; border-bottom:1px solid var(--border-subtle,currentColor);
      background:var(--background-base-lowest,Canvas); color:var(--text-normal,CanvasText);
      font:inherit; font-weight:600; cursor:pointer
    }
    ${root} [data-wta-phone-page] { inline-size:100%!important; min-width:0!important; max-width:100%!important }
    ${root} [data-wta-phone-page] :is([role=main],${token('chatContent')},${token('channelTextArea')},form),
    ${root} [data-list-id="chat-messages"], ${root} [id^="chat-messages-"] {
      min-inline-size:0!important; max-inline-size:100%!important; box-sizing:border-box
    }
    ${root} :is([id^="message-content-"],[class^="embedDescription_"],[class*=" embedDescription_"]) {
      overflow-wrap:anywhere; min-width:0
    }
    ${root} [id^="chat-messages-"] :is(img:not([class*="avatar"]):not([class*="emoji"]),video,${token('embedWrapper')}) {
      max-inline-size:100%!important; object-fit:contain
    }
    ${root} [id^="chat-messages-"] pre { max-width:100%; overflow-x:auto }
    ${root} [data-wta-thread-pane] {
      position:absolute!important; inset:0!important; width:100%!important; min-width:0!important;
      max-width:100%!important; z-index:2; background-color:var(--background-base-lower,Canvas)
    }
    ${root} [data-wta-app-sheet] {
      position:fixed!important; inset:auto auto var(--wta-ime-bottom,0px) var(--wta-view-left,0px)!important;
      transform:none!important; translate:none!important; margin:0!important;
      width:var(--wta-view-width,100vw)!important; min-width:0!important; max-width:100vw!important;
      height:min(72dvh,var(--wta-view-height,72vh))!important; max-height:var(--wta-view-height,72vh)!important;
      box-sizing:border-box; z-index:1000; --custom-app-launcher-width:100%; --custom-app-launcher-height:100%;
      padding-bottom:env(safe-area-inset-bottom,0px)
    }
    ${root} [data-wta-app-sheet] ${token('positionContainer')},
    ${root} [data-wta-app-sheet] ${token('positionContainer')} > *,
    ${root} [data-wta-app-sheet] > * {
      box-sizing:border-box; width:100%!important; min-width:0!important; max-width:100%!important;
      max-height:100%!important
    }
    ${root} [data-wta-app-sheet] input { min-width:0; max-width:100%; box-sizing:border-box }
  `;
  document.head.append(css);
  const narrow = matchMedia('(max-width: 760px)');
  const html = document.documentElement;
  let base, side, page, button, sheet, pane, frame = 0, path;
  function menu(open) {
    if (!base || !button) return;
    base.toggleAttribute('data-wta-nav-open',open);
    button.setAttribute('aria-expanded',String(open));
    const zh = /^zh/i.test(document.documentElement.lang || navigator.language);
    button.textContent = open ? (zh ? '\u2039 \u8fd4\u56de\u5185\u5bb9' : '\u2039 Back to content') : (zh ? '\u2630 \u9891\u9053' : '\u2630 Channels');
  }
  function clearNav() {
    button?.remove();
    base?.removeAttribute('data-wta-nav-open');
    base?.removeAttribute('data-wta-phone-base');
    side?.removeAttribute('data-wta-phone-sidebar');
    page?.removeAttribute('data-wta-phone-page');
    base = side = page = button = null;
  }
  function mark(old, next, key) {
    if (old !== next) { old?.removeAttribute(key); next?.setAttribute(key,''); }
    return next;
  }
  function size() {
    const v = window.visualViewport;
    if (!html.hasAttribute('data-wta-discord-phone') || !v) return;
    html.style.setProperty('--wta-view-width',`${v.width}px`);
    html.style.setProperty('--wta-view-height',`${v.height}px`);
    html.style.setProperty('--wta-view-left',`${v.offsetLeft}px`);
    html.style.setProperty('--wta-ime-bottom',`${Math.max(0,innerHeight-v.height-v.offsetTop)}px`);
  }
  function sync() {
    frame = 0;
    const active = narrow.matches && /^\/channels(?:\/|$)/.test(location.pathname);
    html.toggleAttribute('data-wta-discord-phone',active);
    if (!active) {
      clearNav(); sheet = mark(sheet,null,'data-wta-app-sheet'); pane = mark(pane,null,'data-wta-thread-pane');
      for (const key of ['width','height','left']) html.style.removeProperty('--wta-view-'+key);
      html.style.removeProperty('--wta-ime-bottom');
      return;
    }
    if (!base?.isConnected || !side?.isConnected || !page?.isConnected || !button?.isConnected) {
      clearNav();
      const list = document.querySelector(`#app-mount ${token('sidebarList')}`);
      const nav = list?.closest(token('sidebar'));
      const layout = nav?.closest(token('base'));
      const area = layout?.querySelector(token('page'));
      if (nav && area && !nav.contains(area) && getComputedStyle(layout).display === 'grid' &&
          getComputedStyle(nav).display !== 'none') {
        base = layout; side = nav; page = area;
        base.setAttribute('data-wta-phone-base',''); side.setAttribute('data-wta-phone-sidebar','');
        page.setAttribute('data-wta-phone-page','');
        button = document.createElement('button'); button.type = 'button'; button.className = 'wta-channel-switch';
        button.onclick = () => menu(!base.hasAttribute('data-wta-nav-open'));
        base.append(button); menu(false);
      }
    }
    if (location.pathname !== path) { path = location.pathname; menu(false); }
    const open = document.querySelector(`#app-mount ${token('threadSidebarOpen')}`);
    const thread = open && Array.from(open.parentElement?.children || []).find(n =>
      n !== open && n.querySelector('[data-list-id="chat-messages"],[id^="chat-messages-"]'));
    pane = mark(pane,thread || null,'data-wta-thread-pane');
    const position = `${token('positionContainer')}`;
    const anchor = document.querySelector(`#app-mount ${token('positionLayer')} ${position}`);
    const search = anchor || document.querySelector('#app-mount input:is([placeholder*="apps and commands" i],[placeholder*="APP \u548c\u547d\u4ee4"],[aria-label*="apps and commands" i])');
    const layer = search?.closest(token('positionLayer')) || search?.closest(position);
    sheet = mark(sheet,layer || null,'data-wta-app-sheet');
    size();
  }
  const queue = () => { if (!frame) frame = requestAnimationFrame(sync); };
  new MutationObserver(changes => {
    if (changes.some(c => [...c.addedNodes,...c.removedNodes].some(n => n.nodeType === 1))) queue();
  }).observe(document.body,{subtree:true,childList:true});
  document.addEventListener('click', e => {
    if (base?.hasAttribute('data-wta-nav-open') && side.contains(e.target) &&
        e.target.closest?.('a[href^="/channels/"]')?.closest(token('sidebarList'))) menu(false);
  },true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && base?.hasAttribute('data-wta-nav-open') && !sheet) {
      menu(false); button.focus();
    }
  });
  window.addEventListener('popstate',queue);
  window.addEventListener('pageshow',queue);
  narrow.addEventListener('change',queue);
  window.visualViewport?.addEventListener('resize',size);
  window.visualViewport?.addEventListener('scroll',size);
  sync();
})();
