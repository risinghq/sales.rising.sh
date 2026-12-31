import type { TableView } from "@risinghq/ui/table-view";
import { onDestroy } from "svelte";
import { goto } from "$app/navigation";

const TYPING_PAUSE_MS = 250;

type ListViewOptions = {
  /** What the loaded rows answer. */
  loaded: () => TableView;
  /** The address of the list with `params`, which hold its search and page. */
  addressOf: (params: URLSearchParams) => string;
};

/**
 * The search and page of a list that the server answers. The address holds
 * them, so a link or the back button opens the same rows. Call it while a
 * component starts.
 */
export class ListView {
  // What the reader asked for while its rows load.
  #asked = $state.raw<TableView | null>(null);
  #typingPause: ReturnType<typeof setTimeout> | undefined;
  #options: ListViewOptions;

  constructor(options: ListViewOptions) {
    this.#options = options;
    onDestroy(() => clearTimeout(this.#typingPause));
  }

  get current(): TableView {
    return this.#asked ?? this.#options.loaded();
  }

  get isPending(): boolean {
    return this.#asked !== null;
  }

  show = (next: TableView) => {
    const isTyping = next.query !== this.current.query;
    this.#asked = next;

    clearTimeout(this.#typingPause);
    this.#typingPause = setTimeout(
      () => this.#open(next, isTyping),
      isTyping ? TYPING_PAUSE_MS : 0,
    );
  };

  async #open(next: TableView, isTyping: boolean) {
    const params = new URLSearchParams();
    if (next.query.trim()) params.set("search", next.query.trim());
    if (next.page > 1) params.set("page", String(next.page));

    await goto(this.#options.addressOf(params), {
      replace: isTyping,
      reset: false,
    });

    if (!isTyping) document.getElementById("main")?.scrollTo({ top: 0 });
    if (this.#asked === next) this.#asked = null;
  }
}
