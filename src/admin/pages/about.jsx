import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import {
  certificationsApi,
  featuresApi,
  getAbout,
  updateAbout,
} from "../../api/aboutApi";
import AboutItemManager from "./aboutItemManager";
import LogoDropzone from "./logoDropzone";

const CONTENT_FIELDS = [
  { name: "eyebrow", label: "Small Title" },
  { name: "heading", label: "Heading" },
  { name: "description", label: "Description", textarea: true },
];

const EXECUTIVE_FIELDS = [
  { name: "companyName", label: "Company Name" },
  { name: "companyTagline", label: "Company Tagline" },
  { name: "executiveLabel", label: "Leadership Title" },
  { name: "executiveQuote", label: "Quote", textarea: true },
  { name: "executiveName", label: "Executive Name" },
  { name: "executiveDesignation", label: "Executive Designation" },
];

const TEXT_FIELDS = [...CONTENT_FIELDS, ...EXECUTIVE_FIELDS];

const FEATURE_FIELDS = [
  { name: "icon", label: "Icon", type: "icon" },
  { name: "title", label: "Title", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
];

const CERTIFICATION_FIELDS = [
  { name: "title", label: "Title", type: "text" },
  { name: "subtitle", label: "Subtitle", type: "text" },
];

export default function AdminAbout() {
  return (
    <div className="min-h-screen space-y-7 bg-[#f4f7f5] p-4 sm:p-6 lg:p-8">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#7a9487]">
          Content Management
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[#104735] sm:text-4xl">
          About Section
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage the company section shown on the home and About pages.
        </p>
      </div>

      <MainContentForm />

      <AboutItemManager
        title="Feature Cards"
        description="The cards shown below the description."
        itemLabel="Feature"
        fields={FEATURE_FIELDS}
        api={featuresApi}
      />

      <AboutItemManager
        title="Certifications"
        description="The bar at the bottom of the leadership card."
        itemLabel="Certification"
        fields={CERTIFICATION_FIELDS}
        api={certificationsApi}
      />
    </div>
  );
}

function MainContentForm() {
  // null until the saved content has loaded
  const [formData, setFormData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchAbout = async () => {
      try {
        const { data } = await getAbout();

        if (mounted) {
          setFormData({
            logo: data.logo ?? "",
            ...Object.fromEntries(
              TEXT_FIELDS.map(({ name }) => [name, data[name]])
            ),
          });
        }
      } catch (err) {
        console.error("Fetch about section error:", err);

        if (mounted) {
          setError(
            err?.response?.data?.message ||
              "Failed to load the about section. Refresh the page to try again."
          );
        }
      }
    };

    fetchAbout();

    return () => {
      mounted = false;
    };
  }, []);

  const setField = (name, value) => {
    setSuccess("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const missing = TEXT_FIELDS.find(({ name }) => !formData[name].trim());

    if (missing) {
      setError(`${missing.label} is required.`);
      return;
    }

    try {
      setSaving(true);
      await updateAbout(formData);
      setSuccess("About section updated successfully.");
    } catch (err) {
      console.error("Update about section error:", err);
      setError(
        err?.response?.data?.message || "Failed to update the about section."
      );
    } finally {
      setSaving(false);
    }
  };

  const renderField = ({ name, label, textarea }) => {
    const Input = textarea ? "textarea" : "input";

    return (
      <label key={name} className="block">
        <span className="mb-2 block text-sm font-semibold text-gray-700">
          {label} *
        </span>
        <Input
          name={name}
          value={formData[name]}
          onChange={(e) => setField(name, e.target.value)}
          required
          rows={textarea ? 4 : undefined}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#104735] focus:ring-2 focus:ring-[#104735]/10"
        />
      </label>
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Main content"
      className="rounded-2xl border border-[#e4ece7] bg-white p-5 shadow-sm sm:p-7"
    >
      <h2 className="mb-5 text-xl font-bold text-[#104735]">Main Content</h2>

      {!formData && !error && (
        <div className="flex justify-center py-10">
          <Loader2 className="animate-spin text-[#104735]" size={30} />
        </div>
      )}

      {formData && (
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          <div className="space-y-5">
            {CONTENT_FIELDS.map(renderField)}

            <LogoDropzone
              value={formData.logo}
              onChange={(logo) => setField("logo", logo)}
              onError={setError}
              uploading={uploading}
              onUploadingChange={setUploading}
              disabled={saving}
              hint="Without an uploaded logo, the standard Specterra logo is shown."
            />
          </div>

          <div className="space-y-5">{EXECUTIVE_FIELDS.map(renderField)}</div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {formData && (
        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#104735] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0b3829] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving && <Loader2 size={17} className="animate-spin" />}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      )}
    </form>
  );
}
