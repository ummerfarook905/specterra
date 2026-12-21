import { createElement, useEffect, useState } from "react";
import { getAbout } from "../api/aboutApi";
import { getUploadUrl } from "../api/uploadApi";
import { getAboutIcon } from "./aboutIcons";
import logoIcon from "../assets/logo.png";

export default function AboutSection() {
  const [about, setAbout] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchAbout = async () => {
      try {
        const response = await getAbout();

        if (mounted) setAbout(response.data);
      } catch (err) {
        console.error("Fetch about section error:", err);

        if (mounted) setError("Unable to load this section right now.");
      }
    };

    fetchAbout();

    return () => {
      mounted = false;
    };
  }, []);

  if (!about) {
    return (
      <section className="w-full bg-[#eaf0ed] px-5 py-16 text-center">
        <p className="text-sm font-medium text-[#12603b]">
          {error || "Loading..."}
        </p>
      </section>
    );
  }

  const { features, certifications } = about;
  const certificationColumns =
    certifications.length <= 3 ? certifications.length : 2;

  return (
    <section className="w-full bg-[#eaf0ed] px-5 py-12 md:px-8 lg:px-12 lg:py-10">

      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[1.42fr_1fr] gap-6 items-center">

        {/* LEFT CONTENT */}
        <div className="w-full">

          {/* Heading */}
          <div className="mb-5">
            <p className="text-[11px] font-bold tracking-[1.2px] uppercase text-[#527b0b] mb-1">
              {about.eyebrow}
            </p>

            <h1 className="font-serif text-[30px] md:text-[34px] lg:text-[36px] font-bold leading-[1.2] text-[#063629] max-w-[700px]">
              {about.heading}
            </h1>

            <p className="text-[16px] leading-6 text-[#46504b] mt-2 max-w-[720px] whitespace-pre-line">
              {about.description}
            </p>
          </div>

          {/* FEATURE CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {features.map((feature) => (
              <div
                key={feature.id}
                className="bg-white rounded-[5px] p-4 min-h-[160px] shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className="w-8 h-8 bg-[#063629] rounded-[2px] flex items-center justify-center mb-2">
                  {createElement(getAboutIcon(feature.icon), {
                    size: 17,
                    className: "text-white",
                  })}
                </div>

                <h3 className="font-serif text-[19px] font-bold leading-tight text-[#063629] mb-2">
                  {feature.title}
                </h3>

                <p className="text-[14px] leading-[20px] text-[#46504b]">
                  {feature.description}
                </p>
              </div>
            ))}

          </div>
        </div>

        {/* RIGHT EXECUTIVE CARD */}
        <div className="bg-white rounded-lg shadow-md p-6 md:p-9 lg:p-6 xl:p-9 min-h-[400px] flex flex-col items-center justify-center text-center">

          {/* Company Logo */}
          <div className="mb-9 flex flex-col items-center">

            {/* Logo Symbol */}
            <div className="mb-1 flex h-12 w-12 items-center justify-center">
              <img
                src={getUploadUrl(about.logo) || logoIcon}
                alt={`${about.companyName} logo`}
                className="h-full w-full object-contain"
              />
            </div>

            <h2 className="text-[21px] font-black tracking-tight text-[#16442e] leading-none">
              {about.companyName}
              <sup className="text-[8px] ml-0.5">®</sup>
            </h2>

            <p className="text-[10px] font-bold tracking-wide text-[#244f35] mt-1">
              {about.companyTagline}
            </p>
          </div>

          {/* Executive Information */}
          <div className="w-full mb-5">

            <p className="text-[13px] font-bold tracking-[0.7px] uppercase text-[#527b0b] mb-1">
              {about.executiveLabel}
            </p>

            <blockquote className="font-serif italic text-[17px] leading-[24px] text-[#222] mb-2">
              "{about.executiveQuote}"
            </blockquote>

            <h3 className="font-serif font-bold text-[15px] text-[#063629]">
              {about.executiveName}
            </h3>

            <p className="text-[12px] text-[#46504b] mt-1">
              {about.executiveDesignation}
            </p>

          </div>

          {/* Certification Bar */}
          {certifications.length > 0 && (
            <div
              className="grid w-full gap-y-4 rounded-[4px] bg-[#f0f4f1] px-2 py-4"
              style={{
                gridTemplateColumns: `repeat(${certificationColumns}, minmax(0, 1fr))`,
              }}
            >
              {certifications.map((certification, index) => (
                <div
                  key={certification.id}
                  className={`flex flex-col items-center justify-center px-1 text-center ${
                    index % certificationColumns ? "border-l border-[#c8d2cc]" : ""
                  }`}
                >
                  <h4
                    className={`font-serif text-[13px] font-bold tracking-wide ${
                      index % 2 ? "text-[#527b0b]" : "text-[#063629]"
                    }`}
                  >
                    {certification.title}
                  </h4>
                  <p className="text-[12px] text-[#46504b]">
                    {certification.subtitle}
                  </p>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>
    </section>
  );
}
