
import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Flag,
  CheckCircle2,
  EyeOff,
  Loader2,
} from "lucide-react";

import {
  getAllRoadmap,
  createMilestone,
  updateMilestone,
  deleteMilestone,
} from "../../api/roadmapApi";

const emptyForm = {
  year: "",
  title: "",
  description: "",
  color: "#078443",
  sortOrder: 0,
  isActive: true,
};

// ==================================================
// ROAD SVG - SAME AS PUBLIC WEBSITE
// ==================================================

function Road() {
  const roadPath =
    "M 35 625 C 145 670, 220 590, 320 575 S 490 515, 590 510 S 760 505, 850 465 S 1020 405, 1160 390";

  return (
    <svg
      viewBox="0 0 1200 700"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <filter
          id="roadShadowAdmin"
          x="-20%"
          y="-30%"
          width="140%"
          height="170%"
        >
          <feGaussianBlur in="SourceAlpha" stdDeviation="8" />
          <feOffset dy="9" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.16" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <linearGradient
          id="roadGradientAdmin"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="#155d3c" />
          <stop offset="50%" stopColor="#06472e" />
          <stop offset="100%" stopColor="#033722" />
        </linearGradient>

        <linearGradient
          id="roadEdgeAdmin"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="#a6ce38" />
          <stop offset="100%" stopColor="#6a9f20" />
        </linearGradient>
      </defs>

      {/* ROAD SHADOW */}
      <path
        d={roadPath}
        fill="none"
        stroke="#173e2d"
        strokeWidth="86"
        strokeLinecap="round"
        opacity="0.10"
        filter="url(#roadShadowAdmin)"
      />

      {/* ROAD OUTER EDGE */}
      <path
        d={roadPath}
        fill="none"
        stroke="url(#roadEdgeAdmin)"
        strokeWidth="76"
        strokeLinecap="round"
      />

      {/* ROAD BODY */}
      <path
        d={roadPath}
        fill="none"
        stroke="url(#roadGradientAdmin)"
        strokeWidth="66"
        strokeLinecap="round"
      />

      {/* ROAD TOP EDGE */}
      <path
        d={roadPath}
        fill="none"
        stroke="#8ebd36"
        strokeWidth="2"
        strokeLinecap="round"
        transform="translate(0 -32)"
        opacity="0.8"
      />

      {/* LANE MARKINGS */}
      <path
        d={roadPath}
        fill="none"
        stroke="#ffffff"
        strokeWidth="3"
        strokeDasharray="22 20"
        strokeLinecap="round"
      />

      {/* ROAD ARROW */}
      <path
        d="M 1130 355 L 1170 390 L 1130 425 L 1145 390 Z"
        fill="#087c3d"
        stroke="#6aab29"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ==================================================
// MAIN ROADMAP COMPONENT
// ==================================================

export default function Roadmap() {
  const [milestones, setMilestones] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==================================================
  // FETCH MILESTONES
  // ==================================================

  const loadMilestones = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllRoadmap();

      const data = Array.isArray(response?.data)
        ? response.data
        : [];

      const sortedData = [...data].sort(
        (a, b) =>
          Number(a.sortOrder ?? 0) -
          Number(b.sortOrder ?? 0)
      );

      setMilestones(sortedData);
    } catch (err) {
      console.error("Fetch roadmap error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load roadmap milestones."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMilestones();
  }, []);

  // ==================================================
  // STATISTICS
  // ==================================================

  const totalMilestones = milestones.length;

  const activeMilestones = milestones.filter(
    (item) => item.isActive
  ).length;

  const inactiveMilestones =
    totalMilestones - activeMilestones;

  // ==================================================
  // SEARCH AND FILTER
  // ==================================================

  const filteredMilestones = useMemo(() => {
    return milestones.filter((item) => {
      const searchText = search.toLowerCase();

      const searchMatch =
        String(item.year)
          .toLowerCase()
          .includes(searchText) ||
        item.title
          .toLowerCase()
          .includes(searchText) ||
        (item.description || "")
          .toLowerCase()
          .includes(searchText);

      const statusMatch =
        filter === "all" ||
        (filter === "active" && item.isActive) ||
        (filter === "inactive" && !item.isActive);

      return searchMatch && statusMatch;
    });
  }, [milestones, search, filter]);

  // ==================================================
  // FORM CHANGE
  // ==================================================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // ==================================================
  // ADD MILESTONE
  // ==================================================

  const handleAdd = () => {
    setEditingId(null);

    setForm({
      ...emptyForm,
      sortOrder: milestones.length,
    });

    setShowForm(true);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==================================================
  // EDIT MILESTONE
  // ==================================================

  const handleEdit = (item) => {
    setEditingId(item.id);

    setForm({
      year: item.year,
      title: item.title,
      description: item.description || "",
      color: item.color || "#078443",
      sortOrder: item.sortOrder ?? 0,
      isActive: item.isActive,
    });

    setShowForm(true);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==================================================
  // CANCEL FORM
  // ==================================================

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  // ==================================================
  // CREATE / UPDATE
  // ==================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        year: String(form.year).trim(),
        title: form.title.trim(),
        description: form.description.trim(),
        color: form.color,
        sortOrder: Number(form.sortOrder),
        isActive: form.isActive,
      };

      if (editingId) {
        await updateMilestone(editingId, payload);

        setSuccess("Milestone updated successfully.");
      } else {
        await createMilestone(payload);

        setSuccess("Milestone created successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadMilestones();
    } catch (err) {
      console.error("Save roadmap error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save milestone."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==================================================
  // DELETE
  // ==================================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this milestone?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteMilestone(id);

      setSuccess("Milestone deleted successfully.");

      await loadMilestones();
    } catch (err) {
      console.error("Delete roadmap error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete milestone."
      );
    }
  };

  // ==================================================
  // ACTIVATE / DEACTIVATE
  // ==================================================

  const handleToggleStatus = async (item) => {
    try {
      setError("");
      setSuccess("");

      await updateMilestone(item.id, {
        isActive: !item.isActive,
      });

      setSuccess(
        `Milestone ${
          item.isActive ? "deactivated" : "activated"
        } successfully.`
      );

      await loadMilestones();
    } catch (err) {
      console.error("Update status error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update milestone status."
      );
    }
  };

  // ==================================================
  // DYNAMIC DESKTOP POSITIONS
  // ==================================================

  const desktopMilestones = filteredMilestones.map(
    (item, index) => {
      const count = filteredMilestones.length;

      const progress =
        count === 1 ? 0.5 : index / (count - 1);

      return {
        ...item,
        left: 7.5 + progress * 83.5,
        top: 330 - progress * 220,
        node: {
          x: 90 + progress * 980,
          y: 625 - progress * 235,
        },
        color: item.color || "#078443",
      };
    }
  );

  // ==================================================
  // UI
  // ==================================================

  return (
    <div className="min-h-screen space-y-6 bg-[#f3f7f4] p-4 sm:p-6 lg:p-8">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[3px] text-[#6b8a7b]">
            Content Management
          </p>

          <h1 className="text-3xl font-extrabold text-[#104735]">
            Strategic Roadmap
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your company's milestones and achievements.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#104735] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#104735]/10 transition hover:bg-[#063629]"
        >
          <Plus size={19} />
          Add Milestone
        </button>
      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <div className="rounded-2xl border border-[#dfe9e3] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Flag size={17} />
            Total Milestones
          </div>

          <p className="mt-3 text-3xl font-extrabold text-[#104735]">
            {totalMilestones}
          </p>
        </div>

        <div className="rounded-2xl border border-[#dfe9e3] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <CheckCircle2 size={17} />
            Active Milestones
          </div>

          <p className="mt-3 text-3xl font-extrabold text-green-600">
            {activeMilestones}
          </p>
        </div>

        <div className="rounded-2xl border border-[#dfe9e3] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <EyeOff size={17} />
            Inactive Milestones
          </div>

          <p className="mt-3 text-3xl font-extrabold text-slate-500">
            {inactiveMilestones}
          </p>
        </div>
      </div>

      {/* SEARCH / FILTER / REFRESH */}
      {/* <div className="flex flex-col gap-3 rounded-2xl border border-[#dfe9e3] bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">

        <div className="relative w-full lg:max-w-[450px]">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search roadmap milestones..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-[#f9fbfa] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#104735]"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#104735]"
          >
            <option value="all">All Milestones</option>
            <option value="active">Active Milestones</option>
            <option value="inactive">Inactive Milestones</option>
          </select>

          <button
            type="button"
            onClick={loadMilestones}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div> */}

      
      {/* ADD / EDIT MILESTONE MODAL */}
      {showForm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061b14]/65 p-3 backdrop-blur-md sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) handleCancel();
          }}
        >
          <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex shrink-0 items-center justify-between bg-[#104735] px-6 py-5 sm:px-7">
              <div>
                <p className="mb-1 text-[11px] font-bold uppercase tracking-[2px] text-[#b4ff35]">
                  Roadmap Management
                </p>

                <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                  {editingId ? "Edit Milestone" : "Add New Milestone"}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
                aria-label="Close modal"
              >
                <X size={23} />
              </button>
            </div>

            {/* MODAL BODY */}
            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="space-y-5 overflow-y-auto p-6 sm:px-7 sm:py-7">

                {/* YEAR AND TITLE */}
                <div className="grid gap-5 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Milestone Year <span className="text-red-500">*</span>
                    </label>

                    <input
                      name="year"
                      value={form.year}
                      onChange={handleChange}
                      placeholder="Example: 2000"
                      required
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#104735] focus:ring-2 focus:ring-[#104735]/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Milestone Title <span className="text-red-500">*</span>
                    </label>

                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="Enter milestone title"
                      required
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#104735] focus:ring-2 focus:ring-[#104735]/10"
                    />
                  </div>
                </div>

                {/* DESCRIPTION */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Enter milestone description..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#104735] focus:ring-2 focus:ring-[#104735]/10"
                  />
                </div>

                {/* COLOR AND DISPLAY ORDER */}
                <div className="grid gap-5 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Milestone Color
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-2">
                      <input
                        type="color"
                        name="color"
                        value={form.color}
                        onChange={handleChange}
                        className="h-10 w-14 cursor-pointer rounded-lg border-0"
                      />

                      <span className="text-sm font-medium text-slate-600">
                        {form.color}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Display Order
                    </label>

                    <input
                      type="number"
                      name="sortOrder"
                      min="0"
                      value={form.sortOrder}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#104735] focus:ring-2 focus:ring-[#104735]/10"
                    />
                  </div>
                </div>

                {/* PUBLIC WEBSITE STATUS */}
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-[#f8faf9] p-4">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={form.isActive}
                    onChange={handleChange}
                    className="h-4 w-4 accent-[#104735]"
                  />

                  <span>
                    <span className="block text-sm font-semibold text-[#104735]">
                      Show on public website
                    </span>

                    <span className="mt-1 block text-xs text-slate-500">
                      Active milestones will appear on your public roadmap.
                    </span>
                  </span>
                </label>

                {/* ERROR INSIDE MODAL */}
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </div>
                )}
              </div>

              {/* MODAL FOOTER */}
              <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-slate-100 bg-[#f8fafb] px-6 py-4 sm:px-7">

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#104735] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#063629] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={17} />
                      {editingId ? "Update Milestone" : "Create Milestone"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* ==================================================
          ROADMAP PREVIEW - EXACT PUBLIC WEBSITE UI
      ================================================== */}

      <div className="overflow-hidden rounded-2xl border border-[#dfe9e3] bg-white shadow-sm">

        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-[#104735]">
            Roadmap Preview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Live preview of your public website strategic roadmap.
          </p>
        </div>

        <div className="p-4 sm:p-6">

          {loading ? (
            <div className="flex min-h-[250px] items-center justify-center gap-3 text-sm text-slate-500">
              <Loader2 size={20} className="animate-spin" />
              Loading roadmap...
            </div>
          ) : filteredMilestones.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
              <Flag size={35} className="mb-3 text-slate-300" />

              <h3 className="font-semibold text-[#104735]">
                No milestones found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Add a milestone or change your search and filter.
              </p>
            </div>
          ) : (
            <>
              {/* DESKTOP ROADMAP */}
              <div className="relative mx-auto hidden h-[690px] w-full max-w-[1200px] lg:block">

                <Road />

                {desktopMilestones.map((item) => (
                  <div
                    key={item.id}
                    className="absolute z-10 w-[155px] -translate-x-1/2"
                    style={{
                      left: `${item.left}%`,
                      top: `${item.top}px`,
                    }}
                  >
                    {/* PUBLIC CARD */}
                    <div
                      className="relative rounded-[17px] border-2 bg-white px-3 pb-4 pt-3 text-center shadow-[0_8px_18px_rgba(15,50,30,0.10)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_14px_25px_rgba(15,50,30,0.16)]"
                      style={{
                        borderColor: item.color,
                      }}
                    >
                      <div
                        className="mx-auto mb-3 rounded-full px-2 py-1.5 text-xl font-extrabold tracking-wide text-white"
                        style={{
                          backgroundColor: item.color,
                        }}
                      >
                        {item.year}
                      </div>

                      <h3 className="min-h-[48px] font-sans text-[15px] font-bold leading-[21px] text-[#14251c]">
                        {item.title}
                      </h3>
                    </div>

                    {/* CONNECTOR */}
                    <div
                      className="absolute left-1/2 top-full -z-10 w-[5px] -translate-x-1/2"
                      style={{
                        height: `${Math.max(
                          30,
                          item.node.y - item.top - 155
                        )}px`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                ))}

                {/* ROAD NODE MARKERS */}
                <svg
                  viewBox="0 0 1200 700"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                >
                  {desktopMilestones.map((item) => (
                    <g key={item.id}>
                      <circle
                        cx={item.node.x}
                        cy={item.node.y}
                        r="14"
                        fill={item.color}
                        stroke="white"
                        strokeWidth="5"
                      />
                    </g>
                  ))}
                </svg>
              </div>

              {/* TABLET / MOBILE ROADMAP */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:hidden">
                {filteredMilestones.map((item, index) => {
                  const color = item.color || "#078443";

                  return (
                    <article
                      key={item.id}
                      className="relative overflow-hidden rounded-xl border border-[#dce8df] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div
                        className="absolute left-0 top-0 h-full w-1.5"
                        style={{ backgroundColor: color }}
                      />

                      <div className="flex items-center gap-4">
                        <div className="min-w-0">
                          <p
                            className="text-2xl font-extrabold"
                            style={{ color }}
                          >
                            {item.year}
                          </p>

                          <h3 className="text-base font-bold text-[#123d2a]">
                            {item.title}
                          </h3>
                        </div>
                      </div>

                      <div className="mt-4 h-1 rounded-full bg-[#e8eee9]">
                        <div
                          className="h-1 rounded-full"
                          style={{
                            backgroundColor: color,
                            width: `${
                              ((index + 1) /
                                filteredMilestones.length) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ==================================================
          MILESTONE MANAGEMENT
          ADMIN ACTIONS OUTSIDE PREVIEW
      ================================================== */}

      <div className="overflow-hidden rounded-2xl border border-[#dfe9e3] bg-white shadow-sm">

        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-[#104735]">
            Manage Milestones
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Edit, activate, deactivate, or delete roadmap milestones.
          </p>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-slate-500">
            Loading milestones...
          </p>
        ) : filteredMilestones.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">
            No milestones found.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredMilestones.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-10 w-1.5 rounded-full"
                    style={{
                      backgroundColor: item.color || "#078443",
                    }}
                  />

                  <div>
                    <p className="font-bold text-[#104735]">
                      {item.year} — {item.title}
                    </p>

                    <p className="text-xs text-slate-500">
                      Display order: {item.sortOrder}
                    </p>

                    <span
                      className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-semibold ${
                        item.isActive
                          ? "bg-green-50 text-green-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {item.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-[#104735] transition hover:bg-green-50"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50"
                    title={item.isActive ? "Deactivate" : "Activate"}
                  >
                    {item.isActive ? (
                      <EyeOff size={15} />
                    ) : (
                      <CheckCircle2 size={15} />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-lg border border-red-100 px-3 py-2 text-sm text-red-500 transition hover:bg-red-50"
                    title="Delete milestone"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
