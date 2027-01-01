import { assetUrl } from "@openfront/shared/AssetUrls";
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";

@customElement("play-page")
export class PlayPage extends LitElement {
  createRenderRoot() {
    return this;
  }

  render() {
    return html`
      <div id="page-play" class="flex flex-col w-full min-h-0">
        <!-- Mobile top bar -->
        <div
          class="lg:hidden fixed left-0 right-0 top-0 z-40 pt-[env(safe-area-inset-top)] bg-[#071322]/95 border-b border-white/10"
        >
          <div
            class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center h-14 px-2 gap-2"
          >
            <button
              id="hamburger-btn"
              class="col-start-1 justify-self-start h-11 w-11 flex text-white/90 rounded-[10px] items-center justify-center transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aquarius"
              data-i18n-aria-label="main.menu"
              aria-expanded="false"
              aria-controls="sidebar-menu"
              aria-haspopup="dialog"
              data-i18n-title="main.menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.8"
                stroke="currentColor"
                class="w-6 h-6 pointer-events-none"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5"
                />
              </svg>
            </button>
            <a
              href="#"
              class="col-start-2 flex items-center justify-center min-w-0"
              aria-label="SuperFront"
            >
              <img
                src=${assetUrl("images/SuperFrontLogo.svg")}
                alt="SuperFront"
                class="h-7 w-auto"
              />
            </a>
          </div>
        </div>
        <div class="lg:hidden h-[calc(env(safe-area-inset-top)+56px)]"></div>

        <div
          class="w-full max-w-[1180px] mx-auto px-4 sm:px-6 pt-3 pb-8 lg:pt-0 flex flex-col gap-4"
        >
          <!-- Desktop masthead: wordmark + tagline on the left, name on the right -->
          <div class="hidden lg:flex items-end justify-between gap-6 pt-3 pb-1">
            <div class="flex flex-col gap-1.5 min-w-0">
              <img
                src=${assetUrl("images/SuperFrontLogo.svg")}
                alt="SuperFront"
                class="h-11 w-auto self-start"
              />
              <p
                class="text-[13px] text-white/55 max-w-md tracking-wide"
                data-i18n="superfront.tagline"
              ></p>
            </div>
            <div class="flex flex-col items-end gap-1.5 shrink-0">
              <span
                class="text-[11px] font-semibold tracking-[0.16em] uppercase text-white/45"
                data-i18n="superfront.commander"
              ></span>
              <div
                class="w-[320px] bg-surface/85 border border-white/10 rounded-[10px] p-1"
              >
                <username-input simple class="block w-full h-10"></username-input>
              </div>
            </div>
          </div>
          <div
            class="lg:hidden bg-surface/85 border border-white/10 rounded-[10px] p-1"
          >
            <username-input simple class="block w-full h-10"></username-input>
          </div>
          <game-mode-selector></game-mode-selector>
        </div>
      </div>
    `;
  }
}
