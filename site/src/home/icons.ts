// The icons the front page's boxes show, filled and in outline. Each is imported by its name: a table looked up by name
// would bring all 4,000.
import { Autorenew, Bolt, Check, Contrast, DarkMode, DensityMedium, DensitySmall, DesktopWindows, Favorite, Home, LightMode, LocalCafe, Mail, ShoppingBag, Smartphone, TabletMac } from '../../../src/material';
import * as Outlined from '../../../src/material/outlined';

export const FILLED = { Autorenew, Bolt, Check, Contrast, DarkMode, DensityMedium, DensitySmall, DesktopWindows, Favorite, Home, LightMode, LocalCafe, Mail, ShoppingBag, Smartphone, TabletMac };
export type SiteIcons = Record<keyof typeof FILLED, typeof Favorite>;
export const OUTLINED: SiteIcons = {
  Autorenew: Outlined.Autorenew, Bolt: Outlined.Bolt, Check: Outlined.Check, Contrast: Outlined.Contrast, DarkMode: Outlined.DarkMode,
  DensityMedium: Outlined.DensityMedium, DensitySmall: Outlined.DensitySmall, DesktopWindows: Outlined.DesktopWindows, Favorite: Outlined.Favorite,
  Home: Outlined.Home, LightMode: Outlined.LightMode, LocalCafe: Outlined.LocalCafe, Mail: Outlined.Mail, ShoppingBag: Outlined.ShoppingBag,
  Smartphone: Outlined.Smartphone, TabletMac: Outlined.TabletMac,
};
