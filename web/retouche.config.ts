import { defineConfig } from "retouche-dev/config";

// The components that set their own type. Everything else on the page is plain elements on the theme's sizes.
export default defineConfig({
  components: ["Title", "Card", "One", "PrintKey"],
});
