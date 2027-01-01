import { assetUrl } from "@openfront/shared/AssetUrls";
import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { on, whileConnected } from "../Lifecycle";

const MOBILE_ITEM =
  "nav-menu-item block w-full text-left font-display text-[clamp(22px,3.2vh,34px)] uppercase tracking-[0.04em] " +
  "text-white/75 transition-colors duration-150 cursor-pointer py-2 " +
  "hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aquarius " +
  "[&.active]:text-malibu-blue";

@customElement("mobile-nav-bar")
export class MobileNavBar extends LitElement {
  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    whileConnected(this, () => on(window, "showPage", this._onShowPage));
  }

  connectedCallback() {
    super.connectedCallback();
    const current = window.currentPageId;
    if (current) {
      void this.updateComplete.then(() => {
        this._updateActiveState(current);
      });
    }
  }

  private _onShowPage = (e: Event) => {
    this._updateActiveState((e as CustomEvent).detail);
  };

  private _updateActiveState(pageId: string) {
    this.querySelectorAll(".nav-menu-item").forEach((el) => {
      el.classList.toggle(
        "active",
        (el as HTMLElement).dataset.page === pageId,
      );
    });
  }

  // The drawer is an inline toggle in index.html; close it after a choice.
  private closeMenu = () => {
    const sidebar = document.getElementById("sidebar-menu");
    if (sidebar?.classList.contains("open")) {
      (
        window as unknown as { __toggleSidebar?: (e?: Event) => void }
      ).__toggleSidebar?.();
    }
  };

  render() {
    window.currentPageId ??= "page-play";
    const currentPage = window.currentPageId;

    return html`
      <div class="flex-1 w-full flex flex-col pt-5 pb-5 px-5 gap-1">
        <a
          href="#"
          class="flex flex-col items-center gap-1 mb-6"
          aria-label="SuperFront"
          @click=${this.closeMenu}
        >
          <img
            src=${assetUrl("images/SuperFrontLogo.svg")}
            alt="SuperFront"
            class="w-auto h-auto max-w-[210px] max-h-[4rem]"
          />
        </a>
        <button
          class="${MOBILE_ITEM} ${currentPage === "page-play"
            ? "active"
            : ""}"
          data-page="page-play"
          data-i18n="main.play"
          @click=${this.closeMenu}
        ></button>
        <button
          class="${MOBILE_ITEM} ${currentPage === "page-settings"
            ? "active"
            : ""}"
          data-page="page-settings"
          data-i18n="main.settings"
          @click=${this.closeMenu}
        ></button>
        <button
          class="${MOBILE_ITEM} ${currentPage === "page-help"
            ? "active"
            : ""}"
          data-page="page-help"
          data-i18n="main.help"
          @click=${this.closeMenu}
        ></button>
        <p
          class="mt-auto pt-4 border-t border-white/10 text-[11px] text-white/40"
          data-i18n="superfront.fork_note"
        ></p>
      </div>
    `;
  }
}
