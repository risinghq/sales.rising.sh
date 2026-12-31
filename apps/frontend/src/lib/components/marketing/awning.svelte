<!-- The shop's awning: painted stripes that end in scallops. -->
<div class="shade" aria-hidden="true"><div class="cloth"></div></div>

<style>
	.shade {
		--stripe: clamp(2rem, 5vw, 3.5rem);

		filter: drop-shadow(0 2px 3px rgb(35 28 23 / 18%));
	}

	.cloth {
		height: calc(var(--stripe) * 1.25);
		background:
			linear-gradient(rgb(35 28 23 / 14%), transparent 45%),
			repeating-linear-gradient(
				90deg,
				#f2711c 0 var(--stripe),
				#fffdf9 var(--stripe) calc(var(--stripe) * 2)
			);

		/* A straight band, then half a circle under each stripe. */
		mask:
			linear-gradient(#000 0 0) top / 100% calc(100% - var(--stripe) / 2 + 1px) no-repeat,
			radial-gradient(
					circle at 50% 0,
					#000 calc(var(--stripe) / 2 - 0.5px),
					transparent calc(var(--stripe) / 2)
				)
				0 100% / var(--stripe) calc(var(--stripe) / 2) repeat-x;
	}
</style>
