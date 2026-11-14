declare global {
  interface Window {
    gapi?: any;
    google?: any;
  }
}

let gapiLoaded = false;
let pickerLoaded = false;
let gisLoaded = false;
let zStyleInjected = false;

function injectPickerZIndexFix(): void {
  if (zStyleInjected || typeof document === "undefined") return;
  const style = document.createElement("style");
  style.id = "gpicker-zindex-fix";
  style.textContent = `
    .picker-dialog-bg { z-index: 100000 !important; }
    .picker-dialog { z-index: 100001 !important; }
  `;
  document.head.appendChild(style);
  zStyleInjected = true;
}

function injectScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed loading ${src}`));
    document.head.appendChild(s);
  });
}

async function loadGapi(): Promise<void> {
  if (gapiLoaded) return;
  await injectScript("https://apis.google.com/js/api.js");
  await new Promise<void>((r) =>
    window.gapi.load("picker", { callback: () => r() }),
  );
  pickerLoaded = true;
  gapiLoaded = true;
}

async function loadGis(): Promise<void> {
  if (gisLoaded) return;
  await injectScript("https://accounts.google.com/gsi/client");
  gisLoaded = true;
}

export type PickedFolder = { id: string; name: string };

export async function openFolderPicker(opts: {
  accessToken: string;
  apiKey: string;
  appId: string;
}): Promise<PickedFolder | null> {
  await loadGapi();
  await loadGis();
  injectPickerZIndexFix();
  if (!pickerLoaded || !window.google?.picker) {
    throw new Error("Picker not loaded");
  }

  return new Promise((resolve, reject) => {
    try {
      const view = new window.google.picker.DocsView(
        window.google.picker.ViewId.FOLDERS,
      )
        .setIncludeFolders(true)
        .setSelectFolderEnabled(true)
        .setMimeTypes("application/vnd.google-apps.folder");

      const picker = new window.google.picker.PickerBuilder()
        .setAppId(opts.appId)
        .setOAuthToken(opts.accessToken)
        .setDeveloperKey(opts.apiKey)
        .addView(view)
        .setCallback((data: any) => {
          if (data.action === window.google.picker.Action.PICKED) {
            const f = data.docs?.[0];
            if (f?.id) return resolve({ id: f.id, name: f.name || "Folder" });
            resolve(null);
          } else if (data.action === window.google.picker.Action.CANCEL) {
            resolve(null);
          }
        })
        .build();
      picker.setVisible(true);
    } catch (e) {
      reject(e);
    }
  });
}
