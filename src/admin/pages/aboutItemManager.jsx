import { createElement, useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { aboutIcons, getAboutIcon } from "../../components/aboutIcons";

const inputClass =
  "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#104735] focus:ring-2 focus:ring-[#104735]/10";

const getErrorMessage = (err, fallback) =>
  err?.response?.data?.message || fallback;

// List with add, edit, delete and show/hide, used for both the feature cards
// and the certifications. `fields` is [{ name, label, type }], where type is
// "text", "textarea" or "icon".
export default function AboutItemManager({
  title,
  description,
  itemLabel,
  fields,
  api,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // null when the modal is closed; has an id when editing
  const [form, setForm] = useState(null);
  const [formError, setFormError] = useState("");

  const label = itemLabel.toLowerCase();

  const fetchItems = useCallback(async () => {
    try {
      const response = await api.getAll();
      setItems(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      console.error("Fetch about items error:", err);
      setError(getErrorMessage(err, "Failed to load this list."));
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const clearMessages = () => {
    setError("");
    setSuccess("");
    setFormError("");
  };

  const openAdd = () => {
    clearMessages();
    setForm({
      ...Object.fromEntries(
        fields.map((field) => [
          field.name,
          field.type === "icon" ? Object.keys(aboutIcons)[0] : "",
        ])
      ),
      isActive: true,
      // New items go to the end of the list
      sortOrder: Math.max(0, ...items.map((item) => item.sortOrder)) + 1,
    });
  };

  const openEdit = (item) => {
    clearMessages();
    setForm({ ...item });
  };

  const closeModal = () => {
    if (!saving) setForm(null);
  };

  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearMessages();

    const missing = fields.find((field) => !form[field.name].trim());

    if (missing) {
      setFormError(`${missing.label} is required.`);
      return;
    }

    const payload = {
      ...Object.fromEntries(
        fields.map((field) => [field.name, form[field.name]])
      ),
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder),
    };

    try {
      setSaving(true);

      if (form.id) {
        await api.update(form.id, payload);
      } else {
        await api.create(payload);
      }

      setSuccess(
        `${itemLabel} ${form.id ? "updated" : "created"} successfully.`
      );
      setForm(null);
      await fetchItems();
    } catch (err) {
      console.error("Save about item error:", err);
      setFormError(getErrorMessage(err, `Failed to save ${label}.`));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    clearMessages();

    try {
      await api.update(item.id, { isActive: !item.isActive });
      setSuccess(`${itemLabel} status updated successfully.`);
      await fetchItems();
    } catch (err) {
      console.error("Update about item status error:", err);
      setError(getErrorMessage(err, "Failed to update status."));
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Are you sure you want to delete "${item.title}"?`)) {
      return;
    }

    clearMessages();

    try {
      await api.remove(item.id);
      setSuccess(`${itemLabel} deleted successfully.`);
      await fetchItems();
    } catch (err) {
      console.error("Delete about item error:", err);
      setError(getErrorMessage(err, `Failed to delete ${label}.`));
    }
  };

  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-[#e4ece7] bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-[#104735]">{title}</h2>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          disabled={loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#104735] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0b3829] disabled:opacity-50"
        >
          <Plus size={18} />
          Add {itemLabel}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="animate-spin text-[#104735]" size={30} />
        </div>
      ) : items.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          Nothing here yet.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center"
            >
              <div
                className={`flex min-w-0 flex-1 gap-3 ${
                  item.isActive ? "" : "opacity-50"
                }`}
              >
                {item.icon && (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-[#063629] text-white">
                    {createElement(getAboutIcon(item.icon), { size: 18 })}
                  </span>
                )}

                <div className="min-w-0">
                  <h3 className="font-serif font-bold text-[#073d32]">
                    {item.title}
                    {!item.isActive && (
                      <span className="ml-2 font-sans text-xs font-semibold text-gray-600">
                        Inactive
                      </span>
                    )}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {item.description || item.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(item)}
                  className="mr-2 inline-flex items-center gap-2 text-xs font-semibold text-[#66736d] transition hover:text-[#104735]"
                >
                  {item.isActive ? <EyeOff size={15} /> : <Eye size={15} />}
                  {item.isActive ? "Deactivate" : "Activate"}
                </button>

                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  aria-label={`Edit ${item.title}`}
                  title={`Edit ${label}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-[#64736b] transition hover:border-[#104735] hover:bg-[#104735] hover:text-white"
                >
                  <Pencil size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  aria-label={`Delete ${item.title}`}
                  title={`Delete ${label}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-500 transition hover:bg-red-500 hover:text-white"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Add / Edit Modal */}
      {form && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#061d16]/70 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${form.id ? "Edit" : "Add"} ${itemLabel}`}
            className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#104735] px-5 py-5 text-white sm:px-7">
              <h2 className="text-xl font-bold">
                {form.id ? "Edit" : "Add"} {itemLabel}
              </h2>

              <button
                type="button"
                aria-label="Close"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="max-h-[65vh] space-y-5 overflow-y-auto p-5 sm:p-7">
                {fields.map((field) =>
                  field.type === "icon" ? (
                    <IconPicker
                      key={field.name}
                      label={field.label}
                      value={form[field.name]}
                      onChange={(value) => setField(field.name, value)}
                    />
                  ) : (
                    <label key={field.name} className="block">
                      <span className="mb-2 block text-sm font-semibold text-gray-700">
                        {field.label} *
                      </span>
                      {createElement(
                        field.type === "textarea" ? "textarea" : "input",
                        {
                          name: field.name,
                          value: form[field.name],
                          onChange: (e) => setField(field.name, e.target.value),
                          required: true,
                          className: inputClass,
                          ...(field.type === "textarea" && { rows: 4 }),
                        }
                      )}
                    </label>
                  )
                )}

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-gray-700">
                    Display Order
                  </span>
                  <input
                    type="number"
                    name="sortOrder"
                    min="0"
                    required
                    value={form.sortOrder}
                    onChange={(e) => setField("sortOrder", e.target.value)}
                    className={inputClass}
                  />
                </label>

                <label className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={form.isActive}
                    onChange={(e) => setField("isActive", e.target.checked)}
                    className="h-4 w-4 accent-[#104735]"
                  />
                  Active (visible on the website)
                </label>
              </div>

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
                  disabled={saving}
                  className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#104735] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0b3829] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && <Loader2 size={17} className="animate-spin" />}
                  {saving
                    ? "Saving..."
                    : `${form.id ? "Update" : "Create"} ${itemLabel}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

function IconPicker({ label, value, onChange }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-gray-700">{label}</p>

      <div className="flex flex-wrap gap-2">
        {Object.entries(aboutIcons).map(([name, Icon]) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-pressed={name === value}
            onClick={() => onChange(name)}
            className={`flex h-11 w-11 items-center justify-center rounded-lg border transition ${
              name === value
                ? "border-[#104735] bg-[#104735] text-white"
                : "border-gray-200 text-[#104735] hover:bg-[#e8f0eb]"
            }`}
          >
            <Icon size={20} />
          </button>
        ))}
      </div>
    </div>
  );
}
