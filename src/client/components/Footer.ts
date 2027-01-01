import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";

@customElement("page-footer")
export class Footer extends LitElement {
  createRenderRoot() {
    return this;
  }

  render() {
    return html`
      <footer
        class="[.in-game_&]:hidden bg-[#071322]/95 border-t border-white/10 w-full shrink-0 relative z-50"
      >
        <div
          class="max-w-[1180px] mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/55"
        >
          <p class="text-center sm:text-left leading-relaxed">
            <span data-i18n="main.copyright"></span>
            <span class="mx-2 text-white/25" aria-hidden="true">·</span>
            <a
              href="https://github.com/luistico12/superfront"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-white underline underline-offset-2 decoration-white/25 transition-colors"
              data-i18n="superfront.fork_note"
            ></a>
          </p>
          <lang-selector class="relative shrink-0"></lang-selector>
        </div>
      </footer>
    `;
  }
}
