<script lang="ts">
import { SUPPORT } from "#lib/utils/support.js";
</script>

<!-- How to reach the team, as the end of a sentence. -->
<a href={SUPPORT.whatsappUrl} target="_blank" rel="noopener noreferrer"
	>WhatsApp al {SUPPORT.phoneDisplay}</a
>
o a <a href="mailto:{SUPPORT.email}">{SUPPORT.email}</a>

<style>
	a {
		color: var(--fg);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
</style>
