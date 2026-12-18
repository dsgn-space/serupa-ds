// The icons the site's own frame draws by name (the top bar, the page's buttons, "no page here"), registered so they
// are in the page's HTML from the start: a name that isn't registered is loaded once the page runs, and until then
// its button is empty (the brand and light-or-dark switches were blank for up to two seconds as each page arrived).
// The examples' icons load as an app's would.
import { registerIcons } from '../../src/icons';
import { ArrowBack, ArrowForward, Code, DarkMode, ExpandMore, ExploreOff, LightMode, Menu, Palette, PlayArrow, Search, SearchOff } from '../../src/material/icons';

/** Registers them. Called where the frame is defined (Shell.tsx): the package's "sideEffects": false would drop an
 *  import of this file for its effect alone. */
export function registerSiteIcons(): void {
  registerIcons(ArrowBack, ArrowForward, Code, DarkMode, ExpandMore, ExploreOff, LightMode, Menu, Palette, PlayArrow, Search, SearchOff);
}
