import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";

import {
  createPartner,
  deletePartner,
  getAllPartners,
  updatePartner,
} from "../../api/partnersApi";
import PartnerMark from "../../components/partnerMark";
import LogoDropzone from "./logoDropzone";

const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const emptyForm = {
  name: "",
  subtitle: "",
  logo: "",
  color: "#063629",
  fontSize: 34,
  isItalic: false,
  symbol: "",
  symbolColor: "",
  symbolSize: 40,
  badgeColor: "",
  isActive: true,
  sortOrder: 0,
};

const inputClass =
  "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#104735] focus:ring-2 focus:ring-[#104735]/10";

const getErrorMessage = (err, fallback) =>
  err?.response?.data?.message || fallback;

export default function Partners() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchPartners = async () => {
    try {
      setLoading(true);

      const response = await getAllPartners();
      setPartners(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      console.error("Fetch partners error:", err);
      setError(getErrorMessage(err, "Failed to load partners."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const clearMessages = () => {
    setError("");
    setSuccess("");
    setFormError("");
  };

  const openAddModal = () => {
    clearMessages();
    setEditingPartner(null);
    setFormData({
      ...emptyForm,
      // New partners go to the end of the list
      sortOrder: Math.max(0, ...partners.map((p) => p.sortOrder)) + 1,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (partner) => {
    clearMessages();
    setEditingPartner(partner);
    setFormData(
      Object.fromEntries(
        Object.keys(emptyForm).map((key) => [key, partner[key] ?? ""])
      )
    );
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving || uploading) return;
    setIsModalOpen(false);
  };

  const setField = (name, value) =>
    setFormData((prev) => ({ ...prev, [name]: value }));

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setField(name, type === "checkbox" ? checked : value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!formData.name.trim()) {
      setFormError("Please enter the partner name.");
      return;
    }

    const colors = [
      ["Text color", formData.color, true],
      ["Symbol color", formData.symbolColor, false],
      ["Badge color", formData.badgeColor, false],
    ];

    for (const [label, value, required] of colors) {
      if ((required || value) && !HEX_COLOR.test(value)) {
        setFormError(`${label} must be a hex color such as #17275c.`);
        return;
      }
    }

    const payload = {
      ...formData,
      fontSize: Number(formData.fontSize),
      symbolSize: Number(formData.symbolSize),
      sortOrder: Number(formData.sortOrder),
    };

    try {
      setSaving(true);

      if (editingPartner) {
        await updatePartner(editingPartner.id, payload);
      } else {
        await createPartner(payload);
      }

      setSuccess(
        `Partner ${editingPartner ? "updated" : "created"} successfully.`
      );
      setIsModalOpen(false);
      await fetchPartners();
    } catch (err) {
      console.error("Save partner error:", err);
      setFormError(getErrorMessage(err, "Failed to save partner."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (partner) => {
    if (!window.confirm(`Are you sure you want to delete "${partner.name}"?`)) {
      return;
    }

    clearMessages();

    try {
      await deletePartner(partner.id);
      setSuccess("Partner deleted successfully.");
      await fetchPartners();
    } catch (err) {
      console.error("Delete partner error:", err);
      setError(getErrorMessage(err, "Failed to delete partner."));
    }
  };

  const handleToggleStatus = async (partner) => {
    clearMessages();

    try {
      await updatePartner(partner.id, { isActive: !partner.isActive });
      setSuccess("Partner status updated successfully.");
      await fetchPartners();
    } catch (err) {
      console.error("Update partner status error:", err);
      setError(getErrorMessage(err, "Failed to update status."));
    }
  };

  const busy = saving || uploading;

  return (
    <div className="min-h-screen bg-[#f4f7f5] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#7a9487]">
            Content Management
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#104735] sm:text-4xl">
            Trusted Partners
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage the partner network shown on the home page.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              clearMessages();
              fetchPartners();
            }}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openAddModal}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#104735] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#104735]/10 transition hover:bg-[#0b3829] disabled:opacity-50"
          >
            <Plus size={18} />
            Add Partner
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setError("")}
            className="ml-auto"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {success}
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setSuccess("")}
            className="ml-auto"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Partner cards */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <Loader2 className="animate-spin text-[#104735]" size={35} />
        </div>
      ) : partners.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
          <h3 className="font-serif text-xl font-bold text-[#073d32]">
            No Partners Found
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Add a partner to show it on the home page.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {partners.map((partner) => (
            <article
              key={partner.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#e5ebe7] bg-white shadow-sm"
            >
              <div
                className={`flex min-h-[140px] items-center justify-center overflow-hidden px-3 py-5 ${
                  partner.isActive ? "" : "opacity-40"
                }`}
              >
                <PartnerMark partner={partner} />
              </div>

              <div className="mt-auto border-t border-gray-100 p-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-serif font-bold text-[#073d32]">
                    {partner.name}
                  </h2>

                  <span
                    className={`rounded-md px-2 py-1 text-xs font-semibold text-white ${
                      partner.isActive ? "bg-[#548d13]" : "bg-gray-500"
                    }`}
                  >
                    {partner.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(partner)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#66736d] transition hover:text-[#104735]"
                  >
                    {partner.isActive ? <EyeOff size={15} /> : <Eye size={15} />}
                    {partner.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(partner)}
                      aria-label={`Edit ${partner.name}`}
                      title="Edit partner"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-[#64736b] transition hover:border-[#104735] hover:bg-[#104735] hover:text-white"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(partner)}
                      aria-label={`Delete ${partner.name}`}
                      title="Delete partner"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-500 transition hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#061d16]/70 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="partner-modal-title"
            className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#104735] px-5 py-5 text-white sm:px-7">
              <h2 id="partner-modal-title" className="text-xl font-bold">
                {editingPartner ? "Edit Partner" : "Add Partner"}
              </h2>

              <button
                type="button"
                aria-label="Close"
                onClick={closeModal}
                disabled={busy}
                className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5 sm:p-7">
                {/* Live preview */}
                <div className="flex min-h-[130px] items-center justify-center overflow-hidden rounded-xl border border-[#dce6e0] bg-[#f8fbf9] px-3 py-5">
                  <PartnerMark
                    partner={{
                      ...formData,
                      name: formData.name || "Partner name",
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="Name *">
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Display Order">
                    <input
                      type="number"
                      name="sortOrder"
                      min="0"
                      required
                      value={formData.sortOrder}
                      onChange={handleInputChange}
                      className={inputClass}
                    />
                  </Field>
                </div>

                {/* Logo */}
                <LogoDropzone
                  value={formData.logo}
                  onChange={(logo) => setField("logo", logo)}
                  onError={setFormError}
                  uploading={uploading}
                  onUploadingChange={setUploading}
                  disabled={saving}
                  hint="Without a logo, the name is shown as styled text."
                />

                {/* Text styling only applies when there is no logo */}
                {!formData.logo && (
                  <>
                    <Field label="Subtitle">
                      <input
                        name="subtitle"
                        value={formData.subtitle}
                        onChange={handleInputChange}
                        className={inputClass}
                      />
                    </Field>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <ColorField
                        label="Text Color"
                        name="color"
                        value={formData.color}
                        onChange={handleInputChange}
                      />

                      <Field label="Text Size (10–80)">
                        <input
                          type="number"
                          name="fontSize"
                          min="10"
                          max="80"
                          required
                          value={formData.fontSize}
                          onChange={handleInputChange}
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Symbol">
                        <input
                          name="symbol"
                          value={formData.symbol}
                          onChange={handleInputChange}
                          placeholder="Optional, example: ∞"
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Symbol Size (10–80)">
                        <input
                          type="number"
                          name="symbolSize"
                          min="10"
                          max="80"
                          required
                          value={formData.symbolSize}
                          onChange={handleInputChange}
                          className={inputClass}
                        />
                      </Field>

                      <ColorField
                        label="Symbol Color"
                        name="symbolColor"
                        value={formData.symbolColor}
                        onChange={handleInputChange}
                        placeholder="Same as text"
                      />

                      <ColorField
                        label="Diamond Badge Color"
                        name="badgeColor"
                        value={formData.badgeColor}
                        onChange={handleInputChange}
                        placeholder="No badge"
                      />
                    </div>

                    <CheckboxField
                      label="Italic text"
                      name="isItalic"
                      checked={formData.isItalic}
                      onChange={handleInputChange}
                    />
                  </>
                )}

                <CheckboxField
                  label="Active (visible on the website)"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                />
              </div>

              {/* Kept outside the scroll area so it is always visible */}
              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 border-t border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700 sm:px-7"
                >
                  <AlertCircle size={17} />
                  {formError}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={busy}
                  className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#104735] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0b3829] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && <Loader2 size={17} className="animate-spin" />}
                  {saving
                    ? "Saving..."
                    : editingPartner
                      ? "Update Partner"
                      : "Create Partner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </span>
      {children}
    </label>
  );
}

function ColorField({ label, name, value, onChange, placeholder }) {
  return (
    <div>
      <label
        htmlFor={`partner-${name}`}
        className="mb-2 block text-sm font-semibold text-gray-700"
      >
        {label}
      </label>

      <div className="flex gap-2">
        <input
          type="color"
          name={name}
          aria-label={`${label} picker`}
          // The native picker only accepts six-digit hex values
          value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#ffffff"}
          onChange={onChange}
          className="h-[46px] w-14 shrink-0 cursor-pointer rounded-xl border border-gray-200 bg-white p-1"
        />

        <input
          id={`partner-${name}`}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={inputClass}
        />
      </div>
    </div>
  );
}

function CheckboxField({ label, name, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 accent-[#104735]"
      />
      {label}
    </label>
  );
}
