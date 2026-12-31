<script lang="ts">
import { Heading, Lead } from "@risinghq/ui/svelte/section";
import PageHead from "#lib/components/marketing/page-head.svelte";
import Site from "#lib/components/marketing/site.svelte";
import { SUPPORT } from "#lib/utils/support.js";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();

const SERVICES = [
  {
    name: "Cloudflare",
    gets: "Guarda los datos y los archivos, y ejecuta la IA que lee los mensajes y escribe las respuestas.",
  },
  { name: "Meta", gets: "Entrega los mensajes de WhatsApp e Instagram." },
  {
    name: "TAYPI",
    gets: "Cobra los enlaces de pago, si el negocio lo conecta.",
  },
  {
    name: "Shopify",
    gets: "Recibe los pedidos confirmados, si el negocio conecta su tienda.",
  },
  {
    name: "Cálidda y Power BI",
    gets: "Reciben el DNI para revisar si un cliente tiene crédito, si el negocio vende con él.",
  },
  {
    name: "Google, Apple o Mozilla",
    gets: "Entregan los avisos en el celular del equipo de la tienda, si los activa.",
  },
];
</script>

<PageHead
	title="Privacidad"
	description="Qué datos guarda VendeYa, para qué los usa, quién los ve y cómo pedir que se borren."
	path="/privacidad"
/>

<Site user={data.user}>
	<article class="ui-page">
		<header>
			<Heading level={1}>Privacidad</Heading>
			<Lead>Guardamos lo necesario para que una tienda atienda a sus clientes. No vendemos datos ni los usamos para publicidad.</Lead>
			<p>Vigente desde el 31 de diciembre de 2026.</p>
		</header>

		<section>
			<h2>De quién son los datos</h2>
			<p>Cuando le escribes a una tienda que usa VendeYa, la tienda decide para qué usa tus datos y responde por ellos. Nosotros los guardamos y procesamos por encargo suyo.</p>
			<p>De los datos de quienes abren una cuenta en VendeYa respondemos nosotros.</p>
		</section>

		<section>
			<h2>Qué guardamos</h2>
			<dl>
				<div>
					<dt>De los clientes de una tienda</dt>
					<dd>Su nombre y teléfono o usuario de Instagram, la conversación con sus fotos y notas de voz, sus direcciones, sus pedidos y sus pagos. Si la tienda vende con crédito de Cálidda, también su DNI, el contrato y la grabación de la llamada.</dd>
				</div>
				<div>
					<dt>Del equipo de una tienda</dt>
					<dd>Nombre, correo, teléfono si lo agrega, y un registro de los cambios que hace en el panel. De la contraseña guardamos solo una huella, con la que nadie puede leerla.</dd>
				</div>
			</dl>
		</section>

		<section>
			<h2>La inteligencia artificial</h2>
			<p>Un asistente automático lee los mensajes y los responde. Puede equivocarse, y puedes pedirle hablar con una persona de la tienda. No entrenamos modelos con las conversaciones.</p>
		</section>

		<section>
			<h2>Con quién los compartimos</h2>
			<dl>
				{#each SERVICES as { name, gets } (name)}
					<div>
						<dt>{name}</dt>
						<dd>{gets}</dd>
					</div>
				{/each}
			</dl>
			<p>Estas empresas pueden procesar datos fuera del Perú. Cada tienda ve solo a sus propios clientes.</p>
		</section>

		<section>
			<h2>Cuánto tiempo</h2>
			<p>Las conversaciones y los pedidos se conservan mientras la tienda use VendeYa o hasta que alguien pida borrarlos. No se borran solos.</p>
		</section>

		<section>
			<h2>Cookies</h2>
			<p>Usamos una para mantener tu sesión y otra, que dura 30 minutos, mientras conectas WhatsApp. Al pagar un enlace, tu navegador recuerda que ya pagaste para no cobrarte dos veces. No usamos cookies de publicidad ni de análisis.</p>
		</section>

		<section>
			<h2>Tus derechos</h2>
			<p>La Ley 29733 te permite ver, corregir y borrar tus datos, u oponerte a su uso. Pídeselo a la tienda a la que le escribiste, o a nosotros en <a href="mailto:{SUPPORT.email}">{SUPPORT.email}</a>. Si no quedas conforme, puedes reclamar ante la Autoridad Nacional de Protección de Datos Personales.</p>
			<p>Para dejar de recibir promociones, responde “baja” al mensaje.</p>
		</section>
	</article>
</Site>

<style>
	article {
		display: grid;
		gap: var(--space-12);
		padding-block: var(--space-16) var(--space-24);
	}

	header,
	section {
		max-width: 42rem;
	}

	header {
		display: grid;
		gap: var(--space-4);
	}

	h2 {
		font-size: 2.25rem;
		line-height: 1;
	}

	p,
	dd {
		color: var(--fg-muted);
		line-height: 1.65;
		text-wrap: pretty;
	}

	section > p {
		margin-block-start: var(--space-4);
	}

	dl {
		margin: var(--space-5) 0 0;
	}

	dl > div {
		padding-block: var(--space-4);
		border-block-start: 1px solid var(--border);
	}

	dt {
		font-weight: 600;
	}

	dd {
		margin: var(--space-1) 0 0;
	}

	section a {
		color: var(--fg);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
</style>
