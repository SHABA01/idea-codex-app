import { lazy } from "react";

const loaders = [];

/**
 * A page whose file loads when it is opened. Each update renames the files, so a
 * page that can't load means the app on screen is out of date: reload it, once.
 */
export function loadPage(load) {
  loaders.push(load);
  return lazy(() =>
    load().catch((error) => {
      if (!window.reloadOnce?.()) throw error;
      return new Promise(() => {}); // the reload is on its way
    })
  );
}

/** Fetches the other pages in the background, so that an update can't pull them away. */
export function loadPagesEarly() {
  if (navigator.connection?.saveData) return;
  const wait = window.requestIdleCallback || ((work) => setTimeout(work, 1));
  setTimeout(() => wait(() => loaders.forEach((load) => load().catch(() => {}))), 3000);
}
