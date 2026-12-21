import axios from "axios";

// The CRM backend that receives technical requests. It is a separate server
// from the website backend, so the admin login token is never sent to it.
// VITE_API_BASE_URL is a path on this site, which the Vite proxy forwards to
// VITE_PROXY_TARGET (see .env and vite.config.js).
const CRM_API_URL = (
  import.meta.env.VITE_API_BASE_URL || "/api/v1"
).replace(/\/+$/, "");

// Active services, grouped by main category: [{ name, services }]
export const getActiveServiceGroups = async () => {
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

  const groups = new Map();

  services.forEach((service) => {
    const name =
      service.category?.parent?.name ||
      service.category?.name ||
      "Other services";

    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(service);
  });

  return [...groups]
    .map(([name, items]) => ({ name, services: items }))
    .sort((a, b) => a.name.localeCompare(b.name));
};

// serviceId links the enquiry to a CRM service. Leave it out when the visitor
// did not choose one from the list.
export const submitEnquiry = async (form, serviceId) => {
  // A service that is not in the CRM can only be sent as part of the message
  const message = [
    !serviceId && form.service && `Service required: ${form.service.trim()}`,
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
