<script lang="ts">
import { goto } from "$app/navigation";
import Inbox from "#lib/components/conversations/inbox.svelte";
import Page from "#lib/components/shared/page.svelte";
import { businessPath } from "#lib/state/business.svelte.js";
import { channelQueryOf, waitsForPerson } from "#lib/utils/conversation.js";
import type { PageData } from "./$types";

let { data }: { data: PageData } = $props();

// A wide window has room for a chat beside the list, so it opens the one that
// waits for a person, or the newest. A phone shows the list alone.
$effect(() => {
  const [newest] = data.conversations;
  const first = data.conversations.find(waitsForPerson) ?? newest;
  if (!first || !matchMedia("(min-width: 48rem)").matches) return;

  void goto(
    businessPath(
      `/conversations/${first.phone_number}${channelQueryOf(first)}`,
    ),
    { replace: true },
  );
});
</script>

<Page icon="chat" title="Conversaciones" width="fill">
	<Inbox conversations={data.conversations}>{""}</Inbox>
</Page>
