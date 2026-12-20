type JsonLdProps = Readonly<{
  id?: string;
  data: Record<string, unknown>;
}>;

/**
 * Inyecta datos estructurados schema.org en el HTML inicial.
 * Escapa `<` para que ningún dato dinámico pueda cerrar la etiqueta `<script>`.
 */
export function JsonLd({ id, data }: JsonLdProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
