/** Where onboarding lives; the board links back with `/`. */
export const ONBOARDING_PATH = "/willkommen";

/**
 * Runs in <head> on every page before anything is drawn, and only acts on the board (`/`): a first
 * visit goes to onboarding with `location.replace`, so Back doesn't bounce the user into it again.
 *
 * It stays put when
 * - the URL has a hash (`#uebernehmen/…` from the bookmarklet, `#neu`, …): the payload would be lost;
 * - storage can't be written: the "seen" mark would never stick and every visit would loop back;
 * - onboarding was already shown, or there are signs of earlier use (saved view or colour scheme,
 *   or preferences from before onboarding existed).
 */
export const ONBOARDING_SCRIPT = `try{var l=location;if((l.pathname==="/"||l.pathname==="/index.html")&&!l.hash){var s=localStorage;s.setItem("bt-probe","1");s.removeItem("bt-probe");var r=s.getItem("bt-prefs"),p=r?JSON.parse(r):null,st=p&&p.state;var gesehen=st&&st.onboardingGesehen===true;var frueher=s.getItem("bt-ui")!==null||s.getItem("bt-theme")!==null||(st&&!("onboardingGesehen" in st));if(!gesehen&&!frueher)l.replace(${JSON.stringify(ONBOARDING_PATH)})}}catch(e){}`;
