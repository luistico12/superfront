import { assetUrl } from "@openfront/shared/AssetUrls";
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { on, whileConnected } from "../Lifecycle";
import "./NavUtilityIcons";

@customElement("desktop-nav-bar")
export class DesktopNavBar extends LitElement {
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

  render() {
    window.currentPageId ??= "page-play";
    const currentPage = window.currentPageId;

    return html`
      <nav
        class="hidden lg:flex w-full bg-[#071322]/85 backdrop-blur-md border-b border-white/10 items-center justify-between gap-8 px-6 py-3 shrink-0 z-50 relative"
      >
        <a
          href="#"
          class="flex items-center gap-2 shrink-0"
          aria-label="SuperFront"
        >
          <img
            class="block h-9 w-auto"
            src=${assetUrl("images/SuperFrontLogo.svg")}
            alt="SuperFront"
          />
        </a>
        <div class="flex items-center gap-1">
          <button
            class="nav-menu-item ${currentPage === "page-play"
              ? "active"
              : ""} px-4 py-2 rounded-[10px] text-sm font-semibold tracking-[0.08em] uppercase text-white/70 hover:text-white hover:bg-white/5 cursor-pointer transition-colors [&.active]:text-malibu-blue [&.active]:bg-malibu-blue/10"
            data-page="page-play"
            data-i18n="main.play"
          ></button>
        </div>
        <nav-utility-icons size="desktop"></nav-utility-icons>
      </nav>
    `;
  }
}
