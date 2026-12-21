import { useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { getUploadUrl, uploadImage } from "../../api/uploadApi";

const LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_LOGO_SIZE = 5 * 1024 * 1024;

// Drag-and-drop logo field. The file uploads as soon as it is chosen, and
// onChange receives the stored path ("" when the logo is removed).
export default function LogoDropzone({
  value,
  onChange,
  onError,
  uploading,
  onUploadingChange,
  disabled = false,
  hint,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);
  const busy = disabled || uploading;

  const uploadLogo = async (file) => {
    if (!file || busy) return;

    onError("");

    if (!LOGO_TYPES.includes(file.type)) {
      onError("Please select a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > MAX_LOGO_SIZE) {
      onError("Logo size must be 5 MB or less.");
      return;
    }

    try {
      onUploadingChange(true);
      onChange(await uploadImage(file));
    } catch (err) {
      console.error("Logo upload error:", err);
      onError(err?.response?.data?.message || "Logo upload failed.");
    } finally {
      onUploadingChange(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    uploadLogo(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!busy) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    // Ignore moves between elements inside the drop area
    if (!e.currentTarget.contains(e.relatedTarget)) setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    uploadLogo(e.dataTransfer.files?.[0]);
  };

  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-gray-700">Logo Image</p>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed transition ${
          isDragging
            ? "border-[#104735] bg-[#e8f0eb]"
            : "border-gray-200 bg-[#f9fbf9] hover:border-[#104735]"
        }`}
      >
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex w-full cursor-pointer flex-col items-center gap-2 px-4 py-7 text-center disabled:cursor-not-allowed"
        >
          {uploading ? (
            <Loader2 size={26} className="animate-spin text-[#104735]" />
          ) : value ? (
            <img
              src={getUploadUrl(value)}
              alt="Current logo"
              className="max-h-20 max-w-full object-contain"
            />
          ) : (
            <Upload size={26} className="text-[#104735]" />
          )}

          <span className="text-sm font-semibold text-[#104735]">
            {uploading
              ? "Uploading logo..."
              : isDragging
                ? "Drop the logo here"
                : value
                  ? "Drop a new logo here, or click to change it"
                  : "Drag and drop the logo here, or click to browse"}
          </span>

          <span className="text-xs text-gray-500">
            PNG, JPG or WEBP, up to 5 MB
          </span>
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={LOGO_TYPES.join(",")}
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          disabled={busy}
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-red-500 hover:text-red-700 disabled:opacity-50"
        >
          <Trash2 size={16} />
          Remove logo
        </button>
      ) : (
        <p className="mt-2 text-xs text-gray-500">{hint}</p>
      )}
    </div>
  );
}
