browser.runtime.sendNativeMessage("wta_tap_keyboard", "enabled").then(enabled => {
  if (enabled === true) installTapKeyboardPolicy();
}, () => {});
