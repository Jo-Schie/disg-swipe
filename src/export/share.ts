/**
 * Sharing helpers. On phones/tablets the native share sheet (Web Share API)
 * hands files and text straight to WhatsApp, Mail, Signal, Files …;
 * on desktop we download files and copy text to the clipboard.
 * Nothing is uploaded anywhere – the share sheet is handled by the OS.
 */
import { isTouchDevice } from '../ui/dom';

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

export function download(file: File): void {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

/** Shares a file via the share sheet on touch devices, otherwise downloads it. */
export async function shareFile(file: File, title: string): Promise<void> {
  if (isTouchDevice() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch (e) {
      if (isAbort(e)) return;
    }
  }
  download(file);
}

/** Shares text via the share sheet on touch devices; otherwise copies it. Returns true if copied. */
export async function shareTextMessage(text: string, title: string): Promise<boolean> {
  if (isTouchDevice() && navigator.share) {
    try {
      await navigator.share({ text, title });
      return false;
    } catch (e) {
      if (isAbort(e)) return false;
    }
  }
  await copyText(text);
  return true;
}

export async function shareLink(url: string, title: string): Promise<boolean> {
  if (isTouchDevice() && navigator.share) {
    try {
      await navigator.share({ url, title });
      return false;
    } catch (e) {
      if (isAbort(e)) return false;
    }
  }
  await copyText(url);
  return true;
}
