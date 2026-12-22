import { scan } from './camera.js';

const path = '/_pi-roam/sign-in/link/';
const prefix = `${location.origin}${path}#`;

// Never navigate to an arbitrary scanned or pasted URL. Only rebuild Pi's own
// device-link route, with the current origin and a person.secret fragment.
/** @param {string} raw */
function destination(raw) {
  const value = raw.trim();
  if (!value.startsWith(prefix)) return null;
  const token = value.slice(prefix.length);
  return /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]{22}$/.test(token) ? `${path}#${token}` : null;
}

/**
 * @template {keyof HTMLElementTagNameMap} T
 * @param {T} tag
 * @param {string} text
 * @param {Partial<CSSStyleDeclaration>} [style]
 */
function element(tag, text, style = {}) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  Object.assign(node.style, style);
  return node;
}

/**
 * @param {string} label
 * @param {() => void} action
 * @param {boolean} [secondary]
 */
function button(label, action, secondary = false) {
  const fill = secondary ? 'secondary' : 'primary';
  const node = element('button', label, {
    background: `var(--semantic-color-background-fill-${fill})`,
    color: `var(--semantic-color-text-on-${fill}-fill)`,
    border: 'none',
    padding: '10px 14px',
    minHeight: '44px',
    borderRadius: '10px',
    font: 'inherit',
    fontWeight: '500',
    cursor: 'pointer',
    flex: '1 0 auto',
  });
  node.type = 'button';
  node.onclick = action;
  return node;
}

/** @param {...HTMLButtonElement} items */
function actions(...items) {
  const row = element('div', '', { display: 'flex', flexWrap: 'wrap', gap: '8px' });
  row.append(...items);
  return row;
}

/** @param {Element} title */
function mount(title) {
  const box = element('section', '', {
    width: 'min(100%, 24rem)',
    textAlign: 'left',
    marginTop: '8px',
    display: 'grid',
    gap: '12px',
  });
  box.id = 'pi-paste-device-link';
  box.setAttribute('aria-label', 'Sign in another device');
  title.parentElement?.append(box);
  /** @type {AbortController | undefined} */
  let camera;
  const invalid = `Use your own “Sign in another device” link for ${location.host}.`;
  const hint = () =>
    element(
      'p',
      'On a signed-in device, open Your settings → Sign-ins and security → Sign in another device.',
      {
        color: 'var(--semantic-color-text-secondary)',
      },
    );
  /** @param {string} message */
  function error(message) {
    const node = element('p', message, { color: 'var(--semantic-color-text-negative)' });
    node.setAttribute('role', 'alert');
    return node;
  }
  /** @param {string} [message] */
  function reset(message) {
    camera?.abort();
    camera = undefined;
    const canScan = typeof navigator.mediaDevices?.getUserMedia === 'function';
    const paste = button('Paste sign-in link', pasteLink, canScan);
    const row = actions(paste);
    if (canScan) row.prepend(button('Scan QR code', startCamera));
    box.replaceChildren(row);
    if (message) box.prepend(error(message));
  }
  function cancel() {
    reset();
    box.querySelector('button')?.focus();
  }
  function pasteLink() {
    const input = element('input', '', {
      width: '100%',
      minWidth: '0',
      minHeight: '44px',
      padding: '10px',
      boxSizing: 'border-box',
      border: '1px solid var(--semantic-color-border-primary)',
      borderRadius: '10px',
      background: 'var(--semantic-color-background-canvas)',
      color: 'var(--semantic-color-text-primary)',
      fontSize: '16px',
    });
    input.type = 'password';
    input.autocomplete = 'off';
    input.enterKeyHint = 'go';
    input.placeholder = 'Paste your one-time device link';
    input.setAttribute('aria-label', 'One-time device link');
    const warning = error('');
    input.oninput = () => warning.remove();
    function submit() {
      const target = destination(input.value);
      input.value = '';
      if (target) return location.replace(target);
      warning.textContent = invalid;
      box.append(warning);
      input.focus();
    }
    input.onkeydown = event => {
      if (event.key === 'Enter' && !event.isComposing) submit();
    };
    box.replaceChildren(hint(), input, actions(button('Sign in', submit), button('Cancel', cancel, true)));
    input.focus();
  }
  function startCamera() {
    const video = element('video', '', {
      display: 'block',
      width: 'min(100%, 40vh, 300px)',
      aspectRatio: '1',
      objectFit: 'cover',
      background: '#111',
      borderRadius: '12px',
      justifySelf: 'center',
    });
    video.playsInline = true;
    video.muted = true;
    video.setAttribute('aria-label', 'QR scanner preview');
    const guide = element('p', 'Center your own QR code in the frame. Scanning stays on this device.');
    box.replaceChildren(hint(), video, guide, button('Cancel', cancel, true));
    camera = new AbortController();
    scan(
      video,
      camera.signal,
      text => {
        const target = destination(text);
        if (!target) return reset(invalid);
        camera?.abort();
        camera = undefined;
        // Explicit confirmation: scanning alone must never redeem a link.
        const confirm = element(
          'p',
          `Device link found for ${location.host}. Only sign in if you generated this code yourself.`,
        );
        confirm.setAttribute('role', 'status');
        box.replaceChildren(
          confirm,
          actions(
            button('Sign in', () => location.replace(target)),
            button('Cancel', cancel, true),
          ),
        );
      },
      reset,
    );
  }
  window.addEventListener('pagehide', () => reset());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && camera) reset();
  });
  reset();
}

// PageHeadScripts runs before the base React view mounts. A signed-out page has no plugin host.
if (location.protocol === 'https:' && window.top === window) {
  const observer = new MutationObserver(() => {
    const title = document.querySelector('.pi-roam-signed-out h1');
    if (!title) return;
    observer.disconnect();
    if (!document.getElementById('pi-paste-device-link')) mount(title);
  });
  observer.observe(document, { childList: true, subtree: true });
}
