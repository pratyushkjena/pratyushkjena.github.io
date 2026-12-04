/* "Copy summary" on About: fetch /llms.txt and put it on the clipboard, then say
   "Copied" for two seconds. Without this script the button stays hidden and the link works. */

const block = document.querySelector<HTMLElement>('[data-copy-summary]');
const button = block?.querySelector<HTMLButtonElement>('button[data-src]');
const statusEl = block?.querySelector<HTMLElement>('[role="status"]');

/** The Clipboard API needs a secure context; the fallback copies through a hidden text area. */
async function write(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.className = 'vh';
  document.body.append(area);
  area.select();
  const ok = document.execCommand('copy');
  area.remove();
  if (!ok) throw new Error('copy failed');
}

if (button && statusEl) {
  let timer = 0;
  button.hidden = false;
  button.addEventListener('click', async () => {
    window.clearTimeout(timer);
    try {
      const res = await fetch(button.dataset['src'] ?? '');
      if (!res.ok) throw new Error(String(res.status));
      await write(await res.text());
      statusEl.textContent = statusEl.dataset['copied'] ?? '';
    } catch {
      statusEl.textContent = statusEl.dataset['failed'] ?? '';
    }
    timer = window.setTimeout(() => {
      statusEl.textContent = '';
    }, 2000);
  });
}

export {};
