import { FormEvent, useRef, useState } from "react";

type AddPlayerModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: { name: string; image: string }) => void;
};

export function AddPlayerModal({
  isOpen,
  onClose,
  onAdd,
}: AddPlayerModalProps) {
  const [name, setName] = useState("");
  const [imagePreview, setImagePreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({ name: name.trim(), image: imagePreview });
    setName("");
    setImagePreview("");
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImagePreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setImagePreview(url);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card/95 p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text">Add Player</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-text/60 hover:text-text"
          >
            Esc
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-medium uppercase tracking-wide text-text/60">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-border bg-[#0F1628] px-3 py-2 text-sm text-text outline-none ring-0 focus:border-accent"
              placeholder="Player name"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-medium uppercase tracking-wide text-text/60">
              Image (optional)
            </label>
            <div
              className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-[#0F1628] px-3 py-2 text-xs text-text/70 hover:border-accent/70"
              onClick={() => fileInputRef.current?.click()}
            >
              <span>
                {imagePreview ? "Change image" : "Upload player image"}
              </span>
              <span className="text-[11px] text-text/40">PNG / JPG</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            {imagePreview && (
              <div className="mt-2 flex items-center gap-3">
                <div className="h-10 w-10 overflow-hidden rounded-full border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  className="text-[11px] text-text/50 hover:text-text/80"
                  onClick={() => setImagePreview("")}
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-3 py-1 text-xs text-text/60 hover:text-text/90"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-accent px-4 py-1 text-xs font-semibold uppercase tracking-wide text-black hover:bg-[#ffdf75]"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
