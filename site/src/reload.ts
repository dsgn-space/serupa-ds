// A tab opened before a new version went live asks for files the host no longer has (each version's are named by their
// content) once it moves to another page. It loads the address again, the new version's, rather than saying "Something
// went wrong", but only once in ten seconds, so a file that is really missing shows the error instead of reloading forever.

let reloading = false;
const never = new Promise<never>(() => {});

/** Reloads the page when one of its files is gone (main.tsx). */
export function reloadWhenFilesAreGone() {
  const RELOADED = 'serupa-site-reloaded';
  window.addEventListener('vite:preloadError', (event) => {
    try {
      if (Date.now() - Number(sessionStorage.getItem(RELOADED)) < 10000) return;
      sessionStorage.setItem(RELOADED, String(Date.now()));
    } catch { return; }
    event.preventDefault();
    reloading = true;
    window.location.reload();
  });
}

/** Loads one of the site's files. Once the page is reloading for a new version, what was asked for never arrives: the
 *  page on screen stays until the new one replaces it. It used to flash "Something went wrong" over the whole page
 *  between the missing file and the reload, as the load failed (or, the reload under way, came back empty). */
export const fromSite = <T>(load: () => Promise<T>): Promise<T> =>
  load().then((value) => (reloading ? never : value), (error: unknown) => (reloading ? never : Promise.reject(error)));
