/** Données structurées (schema.org) : ce que Google et les IA lisent pour savoir qui est Walty. */
export default function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
