
import { useState } from "react";

// Enquiries go straight into the Specterra CRM (Enquiries page).
const CRM_API_URL = (
  import.meta.env.VITE_CRM_API_URL || "https://crm.nextradev.com/api/v1"
).replace(/\/+$/, "");

const emptyForm = {
  fullName: "",
  company: "",
  industry: "",
  service: "",
  phone: "",
  location: "",
  requirements: "",
};

function enquiryMessage(form) {
  const lines = [
    "Source: Website enquiry form (specterra.nextradev.com)",
    `Industry: ${form.industry.trim()}`,
    form.service.trim() && `Requested service: ${form.service.trim()}`,
    `Service location: ${form.location.trim()}`,
  ].filter(Boolean);
  const requirements = form.requirements.trim();
  return requirements
    ? `${lines.join("\n")}\n\nRequirements:\n${requirements}`
    : lines.join("\n");
}

function errorText(body) {
  const fields = Array.isArray(body?.errors?.fields) ? body.errors.fields : [];
  if (fields.some((f) => /phone/i.test(f))) return "Please enter a valid phone number, e.g. +91 98765 43210.";
  if (fields.length) return `Please check the form: ${fields.join(", ")}.`;
  const message = body?.message ?? body?.error;
  if (Array.isArray(message)) return message.join(", ");
  if (typeof message === "string" && message) return message;
  return "We could not send your request. Please try again or call us.";
}
import {
  PhoneCall,
  MailCheck,
  Building2,
  Clock,
  LockKeyhole,
  Send,
} from "lucide-react";

export default function Contact() {
  const [formData, setFormData] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null); // { ok: boolean, text: string }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setStatus(null);
    try {
      const response = await fetch(`${CRM_API_URL}/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.fullName.trim(),
          companyName: formData.company.trim(),
          phone: formData.phone.replace(/[^\d+\s-]/g, "").trim(),
          requestedService: formData.service.trim() || undefined,
          message: enquiryMessage(formData),
        }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setStatus({
          ok: false,
          text:
            response.status === 429
              ? "Too many requests. Please wait a minute and try again."
              : errorText(body),
        });
        return;
      }
      const reference = body?.data?.enquiryNumber;
      setFormData(emptyForm);
      setStatus({
        ok: true,
        text: reference
          ? `Thank you. Your request ${reference} has been received. Our team will contact you shortly.`
          : "Thank you. Your request has been received. Our team will contact you shortly.",
      });
    } catch {
      setStatus({
        ok: false,
        text: "We could not reach our server. Please check your connection or call us.",
      });
    } finally {
      setSending(false);
    }
  };

  const labelStyle =
    "block text-[10px] font-bold tracking-[0.6px] text-[#063629] uppercase mb-2";

  const inputStyle =
    "w-full h-[41px] px-4 text-[14px] text-gray-800 placeholder:text-[#9ca7b7] bg-white border border-[#f1f2f1] rounded-[2px] outline-none focus:border-[#174b39] transition-all";

  return (
    <section className="min-h-screen bg-[#f5f9f7] px-5 py-8 md:px-8 md:py-[42px]">

      <div className="max-w-[1184px] mx-auto grid grid-cols-1 lg:grid-cols-[480px_minmax(0,1fr)] gap-6 items-stretch">

        {/* LEFT CONTACT PANEL */}
        <div className="bg-[#002c20] rounded-lg text-white px-8 md:px-10 py-10 md:py-10 shadow-[0_12px_25px_rgba(0,0,0,0.12)] flex flex-col justify-center min-h-[626px]">

          {/* Heading */}
          <div className="mb-5">
            <p className="text-[11px] font-bold tracking-[0.7px] text-[#a7e64c] uppercase mb-1">
              Direct Liaison Desk
            </p>

            <h1 className="font-serif text-[32px] leading-[1.38] font-bold text-white">
              Schedule an On-Site
              <br />
              Engineering Audit
            </h1>

            <p className="text-[14px] leading-[24px] text-[#a8c8bb] mt-1">
              Connect directly with our senior environmental engineers
              and certified hydrologists. We deliver preliminary plant
              assessments within 24 hours.
            </p>
          </div>

          {/* Hotline */}
          <div className="flex gap-2 mb-4">
            <div className="w-10 h-10 shrink-0 bg-[#104735] rounded flex items-center justify-center">
              <PhoneCall size={20} className="text-[#a7e64c]" />
            </div>

            <div className="flex-1">
              <p className="text-[10px] tracking-[0.6px] font-bold text-[#a8c8bb] uppercase">
                Direct Engineering Hotline
              </p>

              <a
                href="tel:+9108023456789"
                className="font-serif text-[18px] font-bold text-white"
              >
                 +91 9188330335
              </a>

            </div>
          </div>

          {/* Email */}
          <div className="flex gap-2 mb-4">
            <div className="w-10 h-10 shrink-0 bg-[#104735] rounded flex items-center justify-center">
              <MailCheck size={21} className="text-[#a7e64c]" />
            </div>

            <div className="flex-1">
              <p className="text-[10px] tracking-[0.6px] font-bold text-[#a8c8bb] uppercase">
                Statutory & Technical Desks
              </p>

              <a
                href="mailto:info@specterra.com"
                className="text-[14px] font-semibold text-white"
              >
                project@specterra.in
              </a>

              {/* <p className="text-[12px] text-[#a8c8bb] mt-1">
                compliance@specterra.com (KSPCB Inquiries)
              </p> */}
            </div>
          </div>

          {/* Address */}
          <div className="flex gap-2 mb-6">
            <div className="w-10 h-10 shrink-0 bg-[#104735] rounded flex items-center justify-center">
              <Building2 size={21} className="text-[#a7e64c]" />
            </div>

            <div className="flex-1">
              <p className="text-[10px] tracking-[0.6px] font-bold text-[#a8c8bb] uppercase mb-0.5">
                Central Engineering Facility
              </p>

              <p className="text-[14px] leading-[24px] font-bold text-white">
                SPECTERRA GEOTECH PRIVATE LIMITED
              </p>

              <p className="text-[14px] leading-[24px] text-white">
                Ramankeriyil Building, 
                <br />
                Chengalam South PO,
                <br />
                Kottayam 686022
              </p>
            </div>
          </div>

          {/* Response SLA */}
          <div className="bg-[#104333] rounded-[3px] px-4 py-4 flex items-center gap-2">
            <Clock size={25} className="text-[#a7e64c] shrink-0" />

            <div>
              <p className="text-[10px] tracking-[0.6px] font-bold text-[#a7e64c] uppercase">
                24-Hour Regulatory Response SLA
              </p>

              <p className="text-[11px] leading-[18px] text-[#a8c8bb]">
                Notice hearings, emergency CTO renewals, and bio-culture
                orders dispatched rapidly.
              </p>
            </div>
          </div>

        </div>

        {/* RIGHT FORM PANEL */}
        <div className="bg-white rounded-lg shadow-[0_3px_5px_rgba(0,0,0,0.12)] px-7 py-10 md:px-10 lg:px-10 xl:px-10 flex flex-col justify-center min-h-[626px]">

          {/* Form Heading */}
          <div className="mb-5">
            <p className="text-[11px] tracking-[0.6px] font-bold text-[#527b0b] uppercase mb-1">
              Fast Response Form
            </p>

            <h2 className="font-serif text-[23px] leading-tight font-bold text-[#063629]">
              Request Plant Audit or Technical Proposal
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-[15px]">

            {/* First Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div>
                <label className={labelStyle}>
                  Full Name *
                </label>

                <input
                  type="text"
                  name="fullName"
                  maxLength={150}
                  maxLength={150}
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh Hegde"
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>
                  Company / Facility Name
                </label>

                <input
                  type="text"
                  name="company"
                  maxLength={150}
                  maxLength={150}
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="e.g. Apex Pharma Chemicals Ltd"
                  className={inputStyle}
                />
              </div>

            </div>

            {/* Second Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div>
                <label className={labelStyle}>
                  Industry Type / Sector *
                </label>

                <input
                  type="text"
                  name="industry"
                  maxLength={150}
                  value={formData.industry}
                  onChange={handleChange}
                  placeholder="e.g. Pharmaceutical, Textile, Food Processing"
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>
                  Service Required 
                </label>

                <input
                  type="text"
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  placeholder="e.g. ETP installation, AMC, Borewell survey"
                  className={inputStyle}
                  maxLength={150}
                />
              </div>

            </div>

            {/* Third Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div>
                <label className={labelStyle}>
                  Phone Number *
                </label>

                <input
                  type="tel"
                  name="phone"
                  maxLength={20}
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  pattern="\+?[0-9][0-9\s\-]{6,14}[0-9]"
                  title="Enter a valid phone number, for example +91 98765 43210"
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>
                  Email Address *
                </label>

                <input
                  type="text"
                  name="location"
                  maxLength={200}
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. ramesh@company.com"
                  pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
                  title="Enter a valid email address, for example name@company.com"
                  className={inputStyle}
                  required
                />
              </div>

            </div>

            {/* Service */}
            <div>
              <label htmlFor="contact-service" className={labelStyle}>
                Service Required
              </label>

              {serviceGroups?.length === 0 ? (
                /* Services could not be loaded, so let visitors type one */
                <input
                  id="contact-service"
                  type="text"
                  name="service"
                  maxLength={150}
                  value={formData.service}
                  onChange={handleChange}
                  placeholder="e.g. ETP installation"
                  className={inputStyle}
                />
              ) : (
                <select
                  id="contact-service"
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  disabled={!serviceGroups}
                  className={`${inputStyle} cursor-pointer disabled:cursor-wait`}
                >
                  <option value="">
                    {serviceGroups ? "Select a service" : "Loading services..."}
                  </option>

                  {serviceGroups?.map((group) => (
                    <optgroup key={group.name} label={group.name}>
                      {group.services.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}

                  <option value={OTHER_SERVICE}>{OTHER_SERVICE}</option>
                </select>
              )}
            </div>

            {/* Requirements */}
            <div>
              <label className={labelStyle}>
                Effluent / Project Requirements & Volume
              </label>

              <textarea
                name="requirements"
                maxLength={1500}
                value={formData.requirements}
                onChange={handleChange}
                rows={3}
                placeholder="Specify effluent volume (KLD/MLD), existing COD/BOD values, notice status or borehole survey requests..."
                className="w-full h-[88px] px-4 py-3 text-[14px] leading-[23px] text-gray-800 placeholder:text-[#9ca7b7] bg-white border border-[#f1f2f1] rounded-[2px] outline-none focus:border-[#174b39] transition-all resize-none"
              />
            </div>

            {/* Submission result */}
            {status && (
              <p
                role={status.type === "error" ? "alert" : "status"}
                className={`rounded-[3px] px-4 py-3 text-[13px] leading-5 ${
                  status.type === "error"
                    ? "bg-red-50 text-red-700"
                    : "bg-[#eaf5e0] text-[#063629]"
                }`}
              >
                {status.text}
              </p>
            )}

            {/* Bottom Section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-0">

              <div className="flex items-center gap-1.5 text-[12px] text-[#4b5550]">
                <LockKeyhole size={14} className="text-[#527b0b]" />
                <span>ISO Certified Confidentiality Assured</span>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full sm:w-[265px] h-[36px] bg-[#104735] hover:bg-[#002c20] disabled:opacity-60 disabled:cursor-wait text-white font-serif font-bold text-[13px] rounded-[4px] shadow-md flex items-center justify-center gap-2 transition-colors duration-300"
              >
                {sending ? "Sending..." : "Submit Technical Request"}
                {sending ? "Sending..." : "Submit Technical Request"}
                <Send size={15} />
              </button>

            </div>

            {status && (
              <p
                role={status.ok ? "status" : "alert"}
                className={`text-[13px] leading-[20px] rounded-[3px] px-4 py-3 ${
                  status.ok
                    ? "bg-[#eef7e2] text-[#2f5a07]"
                    : "bg-[#fdecec] text-[#9b1c1c]"
                }`}
              >
                {status.text}
              </p>
            )}

          </form>

        </div>

      </div>
    </section>
  );
}
