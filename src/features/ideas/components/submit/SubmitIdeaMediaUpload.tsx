import { useRef } from "react";
import { ImagePlus, X } from "lucide-react";

const MAX_IMAGES = 4;
const MAX_BYTES = 2_500_000;

type SubmitMediaUploadProps = {
  images: string[];
  onImagesChange: (images: string[]) => void;
  compact?: boolean;
  label?: string;
};

export function SubmitMediaUpload({ images, onImagesChange, compact, label = "Photos" }: SubmitMediaUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const canAdd = images.length < MAX_IMAGES;

  function removeAt(index: number) {
    onImagesChange(images.filter((_, i) => i !== index));
  }

  function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    const remaining = MAX_IMAGES - images.length;
    const queue = Array.from(files).slice(0, remaining);

    Promise.all(
      queue.map(
        (file) =>
          new Promise<string | null>((resolve) => {
            if (!file.type.startsWith("image/") || file.size > MAX_BYTES) {
              resolve(null);
              return;
            }
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          }),
      ),
    ).then((urls) => {
      const valid = urls.filter((u): u is string => Boolean(u));
      if (valid.length) onImagesChange([...images, ...valid]);
    });
  }

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif"
      multiple
      hidden
      onChange={(e) => {
        handleFiles(e.target.files);
        e.target.value = "";
      }}
    />
  );

  if (compact) {
    return (
      <div className="submit-idea-media-compact">
        <span className="submit-idea-media-compact-label">{label}</span>
        <div className="submit-idea-media-compact-row">
          {images.map((src, index) => (
            <figure key={`${index}-${src.slice(0, 20)}`} className="submit-idea-media-compact-thumb">
              <img src={src} alt="" />
              <button type="button" aria-label="Supprimer" onClick={() => removeAt(index)}>
                <X size={12} />
              </button>
            </figure>
          ))}
          {canAdd ? (
            <button type="button" className="submit-idea-media-compact-add" onClick={() => inputRef.current?.click()}>
              <ImagePlus size={18} />
            </button>
          ) : null}
        </div>
        {fileInput}
      </div>
    );
  }

  return (
    <section className="submit-idea-media" aria-label="Visuels">
      <div className="submit-idea-media-head">
        <div>
          <h2>{label}</h2>
          <p>Jusqu'à {MAX_IMAGES} images — la première est la couverture.</p>
        </div>
        {canAdd ? (
          <button type="button" className="submit-idea-media-add" onClick={() => inputRef.current?.click()}>
            <ImagePlus size={18} strokeWidth={2} />
            Ajouter
          </button>
        ) : null}
      </div>
      {fileInput}
      <div className="submit-idea-media-grid">
        {images.map((src, index) => (
          <figure key={`${index}-${src.slice(0, 24)}`} className="submit-idea-media-thumb">
            <img src={src} alt={`Visuel ${index + 1}`} />
            <button type="button" className="submit-idea-media-remove" aria-label="Supprimer" onClick={() => removeAt(index)}>
              <X size={14} />
            </button>
          </figure>
        ))}
        {canAdd ? (
          <button type="button" className="submit-idea-media-dropzone" onClick={() => inputRef.current?.click()}>
            <ImagePlus size={24} strokeWidth={1.5} />
            <span>Ajouter une photo</span>
          </button>
        ) : null}
      </div>
    </section>
  );
}

/** @deprecated Utiliser SubmitMediaUpload */
export function SubmitIdeaMediaUpload({
  draft,
  onChange,
  compact,
}: {
  draft: { images: string[] };
  onChange: (patch: { images?: string[] }) => void;
  compact?: boolean;
}) {
  return (
    <SubmitMediaUpload
      images={draft.images}
      onImagesChange={(images) => onChange({ images })}
      compact={compact}
    />
  );
}
