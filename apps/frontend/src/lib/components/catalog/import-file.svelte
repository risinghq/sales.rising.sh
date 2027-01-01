<script lang="ts">
import { TextButton } from "@risinghq/ui/svelte/button";
import { FileDrop } from "@risinghq/ui/svelte/file-drop";

type Props = {
  files: File[];
  onchoose?: (files: File[]) => unknown;
  ondownload?: () => void;
  /** Why the file was refused. */
  problem?: string;
};

let { files, onchoose, ondownload, problem }: Props = $props();
</script>

<p>¿Es tu primera vez? <TextButton onclick={ondownload}>Descargar plantilla</TextButton></p>

<FileDrop
	label="Archivo"
	value={files}
	onValueChange={onchoose}
	accept={[".xlsx", ".xls", ".csv"]}
	hint="Excel (.xlsx, .xls) o CSV"
	error={problem}
/>

<style>
	p {
		color: var(--fg-muted);
		font-size: var(--text-sm);
	}
</style>
