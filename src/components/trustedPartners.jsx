import { useEffect, useState } from "react";
import { getPublicPartners } from "../api/partnersApi";
import PartnerMark from "./partnerMark";

export default function TrustedPartners() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchPartners = async () => {
      try {
        const response = await getPublicPartners();

        if (mounted) {
          setPartners(Array.isArray(response?.data) ? response.data : []);
        }
      } catch (err) {
        console.error("Fetch partners error:", err);

        if (mounted) {
          setError("Unable to load our partners right now.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchPartners();

    return () => {
      mounted = false;
    };
  }, []);

  // Nothing to show when every partner is deleted or inactive
  if (!loading && !error && partners.length === 0) return null;

  return (
    <main className="w-full bg-[#eaf0ed] px-4 py-6 sm:px-6">

      {/* PARTNER NETWORK CONTAINER */}
      <section className="relative mx-auto w-full max-w-[1200px] rounded-2xl border border-white/80 bg-white/85 px-4 pb-6 pt-14 shadow-[0_20px_60px_rgba(15,55,38,0.12)] backdrop-blur-xl sm:px-7 sm:pb-8 sm:pt-14 md:px-8">

        {/* GREEN TITLE RIBBON */}
        <div className="absolute left-1/2 top-0 z-10 w-[75%] max-w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-b-2xl rounded-t-lg bg-gradient-to-r from-[#236b21] via-[#0c5526] to-[#236b21] px-5 py-3 text-center shadow-[0_8px_20px_rgba(6,54,41,0.25)]">

          <h2 className="font-serif text-lg font-bold text-white sm:text-xl">
            Our Partner Network
          </h2>

        </div>

        {loading || error ? (
          <p className="py-10 text-center text-sm font-medium text-[#12603b]">
            {error || "Loading partners..."}
          </p>
        ) : (
          /* PARTNER LOGO GRID */
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="group flex min-h-[120px] items-center justify-center overflow-hidden rounded-xl border border-[#dce6e0] bg-gradient-to-br from-white to-[#f8fbf9] px-3 py-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#8cae91] hover:shadow-[0_10px_25px_rgba(6,54,41,0.10)]"
              >
                <PartnerMark partner={partner} />
              </div>
            ))}
          </div>
        )}

      </section>
    </main>
  );
}
