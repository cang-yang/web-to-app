function installTapKeyboardPolicy() {
  if (window.__wtaTapKeyboardPolicy) return;
  const lifetime = new AbortController();
  const options = { capture: true, passive: true, signal: lifetime.signal };
  let muted = null;
  let original = null;
  let tapped = null;
  let expiry = 0;

  function editor(node) {
    if (!(node instanceof HTMLElement)) return null;
    if (node instanceof HTMLInputElement) {
      return !node.disabled && !node.readOnly &&
        /^(text|search|email|tel|url|password|number)$/.test(node.type) ? node : null;
    }
    if (node instanceof HTMLTextAreaElement) return node.disabled || node.readOnly ? null : node;
    if (!node.isContentEditable) return null;
    while (node.parentElement && node.parentElement.isContentEditable) node = node.parentElement;
    return node;
  }

  function restore() {
    if (muted && muted.getAttribute("inputmode") === "none") {
      if (original === null) muted.removeAttribute("inputmode");
      else muted.setAttribute("inputmode", original);
    }
    muted = null;
  }

  function focus(field) {
    if (field === muted) return;
    restore();
    if (!field || field === tapped || field.getAttribute("inputmode") === "none") return;
    original = field.getAttribute("inputmode");
    muted = field;
    muted.setAttribute("inputmode", "none");
  }

  function forgetTap() {
    clearTimeout(expiry);
    tapped = null;
  }

  function activate(event) {
    if (!event.isTrusted || event.button > 0 || event.isPrimary === false) return;
    forgetTap();
    const path = event.composedPath();
    const label = path.find(node => node instanceof HTMLLabelElement);
    tapped = editor(path[0]) || editor(label && label.control);
    if (tapped && tapped === muted) restore();
    expiry = setTimeout(forgetTap, event.type === "click" ? 0 : 700);
  }

  window.addEventListener("pointerdown", event => {
    if (event.pointerType === "touch") forgetTap();
    else activate(event);
  }, options);
  window.addEventListener("pointerup", activate, options);
  window.addEventListener("pointercancel", forgetTap, options);
  window.addEventListener("click", activate, options);
  window.addEventListener("focus", event => focus(editor(event.composedPath()[0])), options);
  window.addEventListener("blur", event => {
    const field = editor(event.composedPath()[0]);
    if (field && field === muted) restore();
  }, options);
  window.__wtaTapKeyboardPolicy = () => {
    lifetime.abort();
    restore();
    forgetTap();
    delete window.__wtaTapKeyboardPolicy;
  };
  let active = document.activeElement;
  while (active && active.shadowRoot && active.shadowRoot.activeElement) active = active.shadowRoot.activeElement;
  focus(editor(active));
}
