<script lang="ts">
const BARS = [5, 9, 14, 8, 12, 16, 10, 6, 13, 15, 9, 11, 7, 12, 8, 5];
</script>

<!-- A voice note as WhatsApp draws it. -->
<span class="voice" aria-hidden="true">
	<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M4 2.5v11l9-5.5z" /></svg>
	<span class="bars">
		{#each BARS as height, index (index)}<i style:height="{height}px"></i>{/each}
	</span>
	<span>0:04</span>
</span>

<style>
	.voice {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-variant-numeric: tabular-nums;
	}

	.bars {
		display: flex;
		align-items: center;
		gap: 2px;
	}

	i {
		width: 2px;
		border-radius: 1px;
		background: #5b7d69;
	}
</style>
