<script lang="ts">
import ImportFile from "#lib/components/catalog/import-file.svelte";
import SceneWindow from "../scene-window.svelte";
</script>

<SceneWindow
	title="Importar productos"
	description="Una fila por variante. La primera fila nombra las columnas: al menos Producto y Precio."
	width="30rem"
>
	<ImportFile files={[]} />
</SceneWindow>
