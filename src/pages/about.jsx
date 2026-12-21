
import AboutSection from "../components/aboutSection";
import StrategicRoadmap from "../components/strategicRoadmap";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import axios from "axios";

// ==========================================
// LEADERSHIP TEAM
// ==========================================



const API_URL = (
  import.meta.env.VITE_SITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const API_ORIGIN = API_URL
  .replace(/\/api(?:\/v\d+)?$/i, "")
  .replace(/\/+$/, "");

const getImageUrl = (image) => {
  if (!image) return "";

  if (/^(https?:)?\/\//i.test(image)) return image;
  if (/^(data|blob):/i.test(image)) return image;

  let imagePath = image
    .replace(/^\/?api\/uploads\//i, "/uploads/")
    .replace(/^uploads\//i, "/uploads/");

  if (!imagePath.startsWith("/")) {
    imagePath = `/uploads/${imagePath}`;
  }

  return `${API_ORIGIN}${imagePath}`;
};

function LeadershipSection() {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchTeam = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(`${API_URL}/team`, {
          signal: controller.signal,
        });

        const members = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        const activeMembers = members
          .filter((member) => member.isActive !== false)
          .sort(
            (a, b) =>
              Number(a.sortOrder ?? 0) -
              Number(b.sortOrder ?? 0)
          );

        setTeamMembers(activeMembers);
      } catch (err) {
        if (err.name === "CanceledError") return;

        console.error("Fetch team error:", err);
        setError("Unable to load the leadership team.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTeam();

    return () => controller.abort();
  }, []);

  return (
    <section className="w-full bg-[#eaf0ed] px-4 py-8 sm:px-6 md:px-8 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1440px]">

        {/* HEADER */}
        <div className="mb-4 grid grid-cols-1 items-start gap-3 md:grid-cols-[1.5fr_1fr] md:gap-8">
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[1.2px] text-[#527b0b]">
              <span className="h-1 w-1 rounded-full bg-[#527b0b]" />
              Technical Governance & Research
            </p>

            <h2 className="font-serif text-[22px] font-bold leading-[1.15] text-[#063629] sm:text-[26px] lg:text-[30px]">
              Engineering & Scientific Leadership Team
            </h2>
          </div>

          <p className="max-w-[450px] text-[9px] leading-[15px] text-[#46504b] md:justify-self-end md:text-[12px]">
            Doctoral researchers, accredited EIA directors, and licensed
            hydrologists directing statutory compliance, biological
            engineering, and turnkey plant execution across South India.
          </p>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex min-h-[220px] items-center justify-center">
            <Loader2
              size={32}
              className="animate-spin text-[#063629]"
            />
          </div>
        ) : error ? (
          <div className="py-10 text-center">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : teamMembers.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-[#46504b]">
              No team members available.
            </p>
          </div>
        ) : (

          /* LEADERSHIP CARDS */
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

            {teamMembers.map((member) => (
              <article
                key={member.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-[5px] border border-[#dce5df] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >

                {/* IMAGE AREA */}
                <div className="relative aspect-[1.15/1] w-full overflow-hidden bg-gradient-to-br from-[#164c3a] via-[#0b382a] to-[#05291f]">

                  {member.image && (
                    <img
                      src={getImageUrl(member.image)}
                      alt={member.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="absolute inset-0 h-full w-full object-cover object-center"
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/5" />

                  {/* TOP BADGE */}
                  <span className="absolute left-1.5 top-1.5 max-w-[85%] truncate rounded-[2px] border border-[#9dfb58]/30 bg-[#063629]/95 px-1.5 py-1 text-[7px] font-bold tracking-wide text-[#c9ff8c]">
                    <span className="mr-1 text-[#9dfb58]">✥</span>
                    {member.badge}
                  </span>

                  {/* EXPERIENCE BADGE */}
                  <span className="absolute bottom-1.5 right-1.5 rounded-[2px] bg-[#a8e85c] px-1.5 py-0.5 text-[9px] font-bold text-[#153b20]">
                    {member.experience}
                  </span>
                </div>

                {/* CARD CONTENT */}
                <div className="flex flex-1 flex-col p-2 sm:p-2.5">

                  {/* NAME */}
                  <h3 className="font-serif text-[18px] font-bold leading-tight text-[#063629]">
                    {member.name}
                  </h3>

                  {/* QUALIFICATION */}
                  <p className="mt-0.5 text-[12px] font-bold leading-[12px] text-[#527b0b]">
                    {member.qualification}
                  </p>

                  {/* DESIGNATION */}
                  <p className="text-[12px] leading-[12px] text-[#46504b]">
                    {member.designation}
                  </p>

                  {/* DESCRIPTION */}
                  <p className="mt-2 text-[12px] leading-[13px] text-[#343d38]">
                    {member.description}
                  </p>

                  {/* SKILLS */}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {(Array.isArray(member.skills) ? member.skills : []).map(
                      (skill, index) => (
                        <span
                          key={`${member.id}-skill-${index}`}
                          className="border border-[#dce5df] bg-[#edf3ef] px-1 py-0.5 text-[11px] font-semibold leading-tight text-[#244b36]"
                        >
                          {skill}
                        </span>
                      )
                    )}
                  </div>

                  {/* BOTTOM INFORMATION */}
                  <div className="mt-auto pt-3">
                    <div className="mb-1.5 flex items-center justify-between gap-1 border-t border-[#e3e9e5] pt-2 text-[11px]">
                      <span className="truncate text-[#68756d]">
                        {member.location}
                      </span>

                      <span className="shrink-0 font-bold text-[#527b0b]">
                        {member.achievement}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}

          </div>
        )}
      </div>
    </section>
  );
}



// ==========================================
// MAIN ABOUT COMPONENT
// ==========================================

export default function About({ show = "all" }) {
  return (
    <main>
      {(show === "all" || show === "company") && <AboutSection />}

      {show === "all" && <StrategicRoadmap />}

      {(show === "all" || show === "leadership") && (
        <LeadershipSection />
      )}
    </main>
  );
}
