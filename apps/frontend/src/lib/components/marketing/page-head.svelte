<script lang="ts">
import PageTitle from "#lib/components/shared/page-title.svelte";

type Props = {
  title: string;
  description: string;
  /** The page's own address, from the root. */
  path: string;
};

let { title, description, path }: Props = $props();

const ORIGIN = "https://sales.rising.sh";
</script>

<!-- What a search engine and a shared link show of a public page. -->
<PageTitle {title} />
<svelte:head>
	<meta name="description" content={description} />
	<link rel="canonical" href="{ORIGIN}{path}" />
	<meta property="og:title" content="{title} | VendeYa" />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="{ORIGIN}{path}" />
	<meta property="og:image" content="{ORIGIN}/landing/card.png" />
	<meta property="og:locale" content="es_PE" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
