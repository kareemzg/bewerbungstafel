import { BASE_PATH } from "@/shared/lib/base-path";

/** Where onboarding lives; the board links back with `/`. */
export const ONBOARDING_PATH = "/willkommen";

/**
 * Runs in <head> on every page before anything is drawn, and only acts on the board (`/` below the
 * base path, e.g. `/bewerbungstafel/` on GitHub Pages): a first visit goes to onboarding with
 * `location.replace`, so Back doesn't bounce the user into it again.
 *
 * It stays put when
 * - the URL has a hash (`#uebernehmen/…` from the bookmarklet, `#neu`, …): the payload would be lost;
 * - storage can't be written: the "seen" mark would never stick and every visit would loop back;
 * - onboarding was already shown, or there are signs of earlier use (saved view or colour scheme,
 *   or preferences from before onboarding existed).
 */
export const onboardingScript = (base: string) =>
  `try{var l=location,b=${JSON.stringify(base)},p=l.pathname;if((p===b+"/"||p===b+"/index.html"||(b&&p===b))&&!l.hash){var s=localStorage;s.setItem("bt-probe","1");s.removeItem("bt-probe");var r=s.getItem("bt-prefs"),q=r?JSON.parse(r):null,st=q&&q.state;var gesehen=st&&st.onboardingGesehen===true;var frueher=s.getItem("bt-ui")!==null||s.getItem("bt-theme")!==null||(st&&!("onboardingGesehen" in st));if(!gesehen&&!frueher)l.replace(b+${JSON.stringify(ONBOARDING_PATH)})}}catch(e){}`;

export const ONBOARDING_SCRIPT = onboardingScript(BASE_PATH);
