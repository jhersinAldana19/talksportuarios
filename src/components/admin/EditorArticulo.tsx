"use client";

import { Image } from "@tiptap/extension-image";
import { Link } from "@tiptap/extension-link";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Underline } from "@tiptap/extension-underline";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { useRef, useState, type ReactNode } from "react";
import { htmlDeTextoPlano } from "@/lib/html-articulo";

/** Editor del artículo: negrita, listas, enlace e imagen. El pegado de Word conserva el formato. */
export function EditorArticulo({ inicial }: { inicial: string }) {
  const archivoRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);
  const pegandoImagen = useRef(false);
  const archivosPendientes = useRef<File[]>([]);
  const [html, setHtml] = useState(() => htmlDeTextoPlano(inicial));
  const [aviso, setAviso] = useState("");
  const [, refrescar] = useState(0);

  const editor = useEditor(
    {
      immediatelyRender: false,
      content: htmlDeTextoPlano(inicial),
      extensions: [
        StarterKit.configure({
          heading: { levels: [2, 3] },
          code: false,
          codeBlock: false,
          horizontalRule: false,
        }),
        Underline,
        Link.configure({
          openOnClick: false,
          autolink: true,
          protocols: ["http", "https", "mailto"],
        }),
        Image.configure({ allowBase64: false }),
        Placeholder.configure({ placeholder: "Escribe, pega desde Word o pega una imagen copiada." }),
      ],
      editorProps: {
        attributes: { class: "editor-hoja", "aria-label": "Texto del artículo" },
        handlePaste: (_vista, evento) => {
          const datos = evento.clipboardData;
          const actual = editorRef.current;
          if (!datos || !actual) return false;
          const archivos = archivosPendientes.current.length > 0 ? archivosPendientes.current : archivosDePortapapeles(datos);
          archivosPendientes.current = [];
          const htmlPegado = datos.getData("text/html");
          const plano = datos.getData("text/plain");
          if (archivos.length > 0 && textoVisible(htmlPegado, plano).length === 0) {
            evento.preventDefault();
            if (!pegandoImagen.current) {
              pegandoImagen.current = true;
              const { from, to } = actual.state.selection;
              void pegarImagenesEn(actual, archivos, from, to, setAviso).finally(() => {
                pegandoImagen.current = false;
              });
            }
            return true;
          }
          if (!htmlPegado && archivos.length === 0) return false;
          evento.preventDefault();
          const { from, to } = actual.state.selection;
          void insertarPegado(actual, htmlPegado, archivos, from, to, setAviso);
          return true;
        },
      },
      onCreate: ({ editor: creado }) => {
        editorRef.current = creado;
        setHtml(creado.getHTML());
        creado.view.dom.addEventListener(
          "paste",
          (evento) => {
            const datos = evento.clipboardData;
            if (!datos) return;
            const archivos = archivosDePortapapeles(datos);
            archivosPendientes.current = archivos;
            const htmlPegado = datos.getData("text/html");
            const plano = datos.getData("text/plain");
            if (archivos.length === 0 || textoVisible(htmlPegado, plano).length > 0 || pegandoImagen.current) return;
            archivosPendientes.current = [];
            evento.preventDefault();
            evento.stopPropagation();
            pegandoImagen.current = true;
            const { from, to } = creado.state.selection;
            void pegarImagenesEn(creado, archivos, from, to, setAviso).finally(() => {
              pegandoImagen.current = false;
            });
          },
          true,
        );
      },
      onTransaction: ({ editor: actual }) => {
        editorRef.current = actual;
        setHtml(actual.getHTML());
        refrescar((n) => n + 1);
      },
    },
    [],
  );

  async function elegirImagen(lista: FileList | null) {
    const archivo = lista?.[0];
    if (!archivo || !editor) return;
    setAviso("Subiendo imagen…");
    const subida = await subirImagen(archivo);
    if (!subida.url) {
      setAviso(subida.error ?? "No se pudo subir la imagen.");
      return;
    }
    editor.chain().focus().setImage({ src: subida.url, alt: "" }).run();
    setAviso("");
    if (archivoRef.current) archivoRef.current.value = "";
  }

  function ponerEnlace() {
    if (!editor) return;
    const previo = editor.getAttributes("link").href as string | undefined;
    const href = window.prompt("Dirección del enlace", previo ?? "https://");
    if (href === null) return;
    if (href.trim() === "") {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim() }).run();
  }

  return (
    <div className="editor-articulo">
      <style>{`
        .editor-articulo { margin-top: 0.35rem; }
        .editor-barra {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem;
          padding: 0.35rem;
          border: 1px solid #e4e4e4;
          border-bottom: 0;
          border-radius: 8px 8px 0 0;
          background: #ffffff;
        }
        .editor-barra button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 2rem;
          height: 2rem;
          padding: 0;
          border: 0;
          border-radius: 6px;
          background: transparent;
          color: #1a1a1a;
          cursor: pointer;
        }
        .editor-barra button:hover,
        .editor-barra button[aria-pressed="true"] { background: #f1f1f8; }
        .editor-barra button:focus-visible { outline: 2px solid #252875; outline-offset: 1px; }
        .editor-barra svg { width: 1.05rem; height: 1.05rem; }
        .editor-hoja {
          min-height: 22rem;
          padding: 0.9rem 1rem 1.2rem;
          border: 1px solid #e4e4e4;
          border-radius: 0 0 8px 8px;
          background: #ffffff;
          color: #1a1a1a;
          font-family: var(--font-inter), Inter, sans-serif;
          font-size: 0.9375rem;
          line-height: 1.65;
          outline: none;
        }
        .editor-hoja:focus { border-color: #252875; }
        .editor-hoja p { margin: 0.55rem 0; }
        .editor-hoja h2 { margin: 1.1rem 0 0.35rem; font-size: 1.25rem; font-weight: 600; line-height: 1.3; }
        .editor-hoja h3 { margin: 1rem 0 0.3rem; font-size: 1.05rem; font-weight: 600; line-height: 1.35; }
        .editor-hoja ul { list-style: disc; margin: 0.55rem 0; padding-left: 1.25rem; }
        .editor-hoja ol { list-style: decimal; margin: 0.55rem 0; padding-left: 1.25rem; }
        .editor-hoja li + li { margin-top: 0.2rem; }
        .editor-hoja a { text-decoration: underline; }
        .editor-hoja img { display: block; max-width: 100%; height: auto; margin: 0.8rem 0; }
        .editor-hoja blockquote { margin: 0.8rem 0; padding-left: 0.85rem; border-left: 2px solid #c7c7c7; }
        .editor-hoja p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          height: 0;
          color: #a1a1a1;
          pointer-events: none;
        }
        .editor-aviso { margin: 0.4rem 0 0; font-size: 0.8125rem; color: #656565; }
        .dark .editor-barra,
        .dark .editor-hoja {
          background: rgb(254 253 253 / 0.06);
          border-color: rgb(254 253 253 / 0.14);
          color: var(--texto);
        }
        .dark .editor-barra button { color: var(--texto); }
        .dark .editor-barra button:hover,
        .dark .editor-barra button[aria-pressed="true"] { background: rgb(254 253 253 / 0.1); }
      `}</style>
      <div className="editor-barra" role="toolbar" aria-label="Formato del artículo">
        <Boton editor={editor} etiqueta="Negrita" activo={editor?.isActive("bold")} onClick={() => editor?.chain().focus().toggleBold().run()}>
          <IconoNegrita />
        </Boton>
        <Boton editor={editor} etiqueta="Cursiva" activo={editor?.isActive("italic")} onClick={() => editor?.chain().focus().toggleItalic().run()}>
          <IconoCursiva />
        </Boton>
        <Boton editor={editor} etiqueta="Subrayado" activo={editor?.isActive("underline")} onClick={() => editor?.chain().focus().toggleUnderline().run()}>
          <IconoSubrayado />
        </Boton>
        <Boton editor={editor} etiqueta="Subtítulo" activo={editor?.isActive("heading", { level: 2 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>
          <IconoSubtitulo />
        </Boton>
        <Boton editor={editor} etiqueta="Lista" activo={editor?.isActive("bulletList")} onClick={() => editor?.chain().focus().toggleBulletList().run()}>
          <IconoLista />
        </Boton>
        <Boton editor={editor} etiqueta="Lista numerada" activo={editor?.isActive("orderedList")} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>
          <IconoNumerada />
        </Boton>
        <Boton editor={editor} etiqueta="Enlace" activo={editor?.isActive("link")} onClick={ponerEnlace}>
          <IconoEnlace />
        </Boton>
        <Boton editor={editor} etiqueta="Imagen" onClick={() => archivoRef.current?.click()}>
          <IconoImagen />
        </Boton>
        <input
          ref={archivoRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          hidden
          onChange={(evento) => void elegirImagen(evento.target.files)}
        />
      </div>
      <EditorContent editor={editor} />
      <input type="hidden" name="contenido" value={html} />
      {aviso ? <p className="editor-aviso" role="status">{aviso}</p> : null}
    </div>
  );
}

function Boton({
  editor,
  etiqueta,
  activo,
  onClick,
  children,
}: {
  editor: Editor | null;
  etiqueta: string;
  activo?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" title={etiqueta} aria-label={etiqueta} aria-pressed={activo ?? false} disabled={!editor} onClick={onClick}>
      {children}
    </button>
  );
}

function esImagen(archivo: File) {
  return archivo.type.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(archivo.name);
}

/** Hay que leer el archivo antes que el HTML: si no, el navegador vacía la imagen copiada. */
function archivosDePortapapeles(datos: DataTransfer) {
  const vistos = new Set<string>();
  const lista: File[] = [];
  const sumar = (archivo: File | null) => {
    if (!archivo || archivo.size === 0 || !esImagen(archivo)) return;
    const clave = `${archivo.name}:${archivo.size}:${archivo.type}:${archivo.lastModified}`;
    if (vistos.has(clave)) return;
    vistos.add(clave);
    lista.push(archivo);
  };
  for (const item of datos.items) {
    if (item.kind === "file") sumar(item.getAsFile());
  }
  for (const archivo of datos.files) sumar(archivo);
  return lista;
}

function textoVisible(html: string, plano: string) {
  const deHtml = html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return (deHtml || plano).trim();
}

async function subirImagen(archivo: File) {
  const datos = new FormData();
  datos.set("archivo", archivo);
  const respuesta = await fetch("/admin/api/imagen-articulo", { method: "POST", body: datos });
  const cuerpo = (await respuesta.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!respuesta.ok || !cuerpo?.url) return { error: cuerpo?.error ?? "No se pudo subir la imagen." };
  return { url: cuerpo.url };
}

function archivoDeDataUrl(dataUrl: string) {
  const coincidencia = /^data:(image\/(?:png|jpeg|webp|gif));base64,([a-z0-9+/=\s]+)$/i.exec(dataUrl);
  if (!coincidencia) return null;
  const tipo = coincidencia[1].toLowerCase() === "image/jpg" ? "image/jpeg" : coincidencia[1].toLowerCase();
  const binario = atob(coincidencia[2].replace(/\s/g, ""));
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i += 1) bytes[i] = binario.charCodeAt(i);
  const extension = tipo.endsWith("png") ? "png" : tipo.endsWith("webp") ? "webp" : tipo.endsWith("gif") ? "gif" : "jpg";
  return new File([bytes], `pegado.${extension}`, { type: tipo });
}

async function pegarImagenesEn(
  editor: Editor,
  archivos: File[],
  desde: number,
  hasta: number,
  setAviso: (texto: string) => void,
) {
  setAviso("Subiendo imagen…");
  const errores: string[] = [];
  let puesta = false;
  for (const archivo of archivos) {
    const subida = await subirImagen(archivo);
    if (!subida.url) {
      if (subida.error) errores.push(subida.error);
      continue;
    }
    const cadena = editor.chain().focus();
    if (!puesta) cadena.setTextSelection({ from: desde, to: hasta });
    cadena.setImage({ src: subida.url, alt: "" }).run();
    puesta = true;
  }
  setAviso(errores[0] ?? (puesta ? "" : "No se pudo pegar la imagen."));
}

async function insertarPegado(
  editor: Editor,
  html: string,
  archivos: File[],
  desde: number,
  hasta: number,
  setAviso: (texto: string) => void,
) {
  setAviso(archivos.length > 0 || html.includes("data:image") ? "Subiendo imágenes…" : "");
  const preparado = await prepararPegado(html, archivos);
  if (preparado.html.trim()) {
    editor.chain().focus().setTextSelection({ from: desde, to: hasta }).insertContent(preparado.html).run();
  }
  setAviso(preparado.error ?? "");
}

async function prepararPegado(html: string, archivos: File[]) {
  let fragmento = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
  fragmento = fragmento.replace(/<h1\b/gi, "<h2").replace(/<\/h1>/gi, "</h2>");
  const errores: string[] = [];
  const dataUrls = [...fragmento.matchAll(/src=(["'])(data:image\/(?:png|jpeg|jpg|webp|gif);base64,[^"']+)\1/gi)];

  for (const coincidencia of dataUrls) {
    const archivo = archivoDeDataUrl(coincidencia[2] ?? "");
    const subida = archivo ? await subirImagen(archivo) : { error: "Una imagen del pegado no se pudo leer." };
    if (subida.url) fragmento = fragmento.replace(coincidencia[2] ?? "", subida.url);
    else {
      fragmento = fragmento.replace(coincidencia[0], "");
      if (subida.error) errores.push(subida.error);
    }
  }

  fragmento = fragmento.replace(/<img\b[^>]*src=(["'])(?!\/(?:imagenes|voces)\/)[^"']*\1[^>]*>/gi, "");
  if (!/<img\b/i.test(fragmento)) {
    for (const archivo of archivos) {
      const subida = await subirImagen(archivo);
      if (subida.url) fragmento += `<p><img src="${subida.url}" alt=""></p>`;
      else if (subida.error) errores.push(subida.error);
    }
  }

  return { html: fragmento, error: errores[0] ?? null };
}

function IconoNegrita() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M8 5h5.2a3.2 3.2 0 0 1 0 6.4H8zM8 11.4h6a3.3 3.3 0 0 1 0 6.6H8z" strokeLinejoin="round" />
    </svg>
  );
}

function IconoCursiva() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M14 5h-4M10 19h6M13.5 5 10 19" strokeLinecap="round" />
    </svg>
  );
}

function IconoSubrayado() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M7 5v6.2a5 5 0 0 0 10 0V5M6 19h12" strokeLinecap="round" />
    </svg>
  );
}

function IconoSubtitulo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M5 6v12M12 6v12M5 12h7M16 16.5h4M18 14.5v4" strokeLinecap="round" />
    </svg>
  );
}

function IconoLista() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M10 7h9M10 12h9M10 17h9" strokeLinecap="round" />
      <circle cx="6.2" cy="7" r="1" fill="currentColor" stroke="none" />
      <circle cx="6.2" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="6.2" cy="17" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconoNumerada() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M11 7h8M11 12h8M11 17h8M5 8.2V5.2l-1.2.6M4.2 12h2.2M4.2 16.2h2.4l-2.2 2.6h2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconoEnlace() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M10 13.5a4 4 0 0 0 5.7.4l2.3-2.3a4 4 0 0 0-5.7-5.7l-1.3 1.3" strokeLinecap="round" />
      <path d="M14 10.5a4 4 0 0 0-5.7-.4L6 12.4a4 4 0 0 0 5.7 5.7l1.3-1.3" strokeLinecap="round" />
    </svg>
  );
}

function IconoImagen() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="4" y="5" width="16" height="14" rx="1.5" />
      <circle cx="9" cy="10" r="1.2" fill="currentColor" stroke="none" />
      <path d="M7 16.5 11 12.5l2.2 2.2 1.6-1.6 3.2 3.4" strokeLinejoin="round" />
    </svg>
  );
}
