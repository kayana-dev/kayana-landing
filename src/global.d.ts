import type { routing } from "@/i18n/routing";
import type messages from "@/messages/id.json";

// Unknown message keys and locales fail `tsc`
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
