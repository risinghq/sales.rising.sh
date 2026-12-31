<script lang="ts">
type Props = {
  /** The page the logo opens. */
  href: string;
};

let { href }: Props = $props();
</script>

<!-- The mark comes from risinghq/icons, `apps/vendeya`: a V that is also a check. -->
<a class="brand" {href} aria-label="VendeYa, inicio">
	<svg viewBox="0 0 100 100" aria-hidden="true">
		<rect width="100" height="100" rx="22" />
		<path transform="translate(17 17) scale(0.66)" d="M8 30H33L47 62L69 8H94L59 92H36Z" />
	</svg>
	<span>VendeYa</span>
</a>

<style>
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.4em;
		border-radius: var(--radius-sm);
		color: var(--fg);
		font-size: var(--brand-size, 1.25rem);
		font-weight: 600;
		letter-spacing: -0.04em;
		line-height: 1.2;

		&:focus-visible {
			outline: 2px solid var(--focus);
			outline-offset: 4px;
		}
	}

	svg {
		width: 1.2em;
		height: 1.2em;
	}

	rect {
		fill: var(--fg);
	}

	path {
		fill: var(--surface);
	}
</style>
