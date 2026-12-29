import axios from "axios";

// The CRM backend that receives technical requests. It is a separate server
// from the website backend, so the admin login token is never sent to it.
// VITE_API_BASE_URL is a path on this site, which the Vite proxy forwards to
// VITE_PROXY_TARGET (see .env and vite.config.js).
const CRM_API_URL = (
  import.meta.env.VITE_API_BASE_URL || "/api/v1"
).replace(/\/+$/, "");

const byName = (a, b) => a.name.localeCompare(b.name);

// Active services as a category tree:
// [{ name, subcategories: [{ name, services: [...] }] }]
export const getActiveServiceTree = async () => {
  const services = [];
  let page = 1;
  let totalPages = 1;

  // The API returns at most 100 services per page
  while (page <= totalPages) {
    const response = await axios.get(`${CRM_API_URL}/services`, {
      params: { isActive: true, sortBy: "name", sortOrder: "asc", limit: 100, page },
      timeout: 20000,
    });

    services.push(...response.data.data);
    totalPages = response.data.pagination?.totalPages ?? 1;
    page += 1;
  }

  const categories = new Map();

  services.forEach((service) => {
    // A service's category is the subcategory; its parent is the main category.
    // A category without a parent is treated as both.
    const subcategory = service.category?.name || "Other services";
    const category = service.category?.parent?.name || subcategory;

    if (!categories.has(category)) categories.set(category, new Map());
    const subcategories = categories.get(category);

    if (!subcategories.has(subcategory)) subcategories.set(subcategory, []);
    subcategories.get(subcategory).push(service);
  });

  return [...categories]
    .map(([name, subcategories]) => ({
      name,
      subcategories: [...subcategories]
        .map(([subName, items]) => ({ name: subName, services: items }))
        .sort(byName),
    }))
    .sort(byName);
};

// serviceId links the enquiry to a CRM service. Without one, serviceNote
// (such as a category, or a service the visitor typed) goes in the message.
export const submitEnquiry = async (form, { serviceId, serviceNote } = {}) => {
  const message = [
    serviceNote && `Service required: ${serviceNote}`,
    form.requirements.trim(),
  ]
    .filter(Boolean)
    .join("\n");

  const response = await axios.post(
    `${CRM_API_URL}/enquiries`,
    {
      name: form.fullName.trim(),
      companyName: form.company.trim() || undefined,
      phone: form.phone.trim(),
      email: form.email.trim(),
      serviceId,
      message: message || undefined,
    },
    { timeout: 20000 }
  );

  return response.data;
};
