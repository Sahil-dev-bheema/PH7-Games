// src/pages/UserProfile.jsx
import React, { useEffect, useMemo, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { useAuth } from "../../context/AuthContext";

/* ---------- money formatter ---------- */
const fmtMoney = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n || 0));

/* ---------- helpers ---------- */
const toYMD = (d) => {
  const x = d ? new Date(d) : null;
  if (!x || Number.isNaN(x.getTime())) return "—";
  return x.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const pickPayload = (root) => {
  const r = root || {};
  const candidate = r?.data?.data ?? r?.data ?? r?.result ?? r ?? {};
  return candidate?.data ?? candidate;
};

/* ---------- UI ---------- */
const Pill = ({ children, tone = "neutral" }) => {
  const cls =
    tone === "green"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : tone === "amber"
      ? "bg-amber-50 text-amber-700 ring-amber-200"
      : tone === "teal"
      ? "bg-teal-50 text-teal-700 ring-teal-200"
      : "bg-slate-50 text-slate-700 ring-slate-200";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${cls}`}
    >
      {children}
    </span>
  );
};

const StatCard = ({ label, value, sub, accent = "teal" }) => {
  const accentCls =
    accent === "green"
      ? "from-emerald-500/10 to-emerald-100/40 ring-emerald-200"
      : accent === "amber"
      ? "from-amber-500/10 to-amber-100/40 ring-amber-200"
      : "from-teal-500/10 to-cyan-100/40 ring-teal-200";

  return (
    <div
      className={`rounded-3xl bg-gradient-to-br ${accentCls} p-5 sm:p-6 ring-1 shadow-sm`}
    >
      <p className="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-[0.18em]">
        {label}
      </p>
      <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 break-words">
        {value}
      </p>
      {sub ? <p className="mt-2 text-sm text-slate-600 leading-relaxed">{sub}</p> : null}
    </div>
  );
};

const PackageCard = ({ title, price, purchasedAt, index }) => (
  <div className="group rounded-3xl border border-slate-200 bg-white/90 p-4 sm:p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Pill tone="teal">Package #{index + 1}</Pill>
        </div>

        <h3 className="mt-3 text-base sm:text-lg font-bold text-slate-900 break-words">
          {title || "Package"}
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Purchased on <span className="font-medium text-slate-700">{toYMD(purchasedAt)}</span>
        </p>
      </div>

      <div className="shrink-0 rounded-2xl bg-emerald-50 px-3 py-2 text-right ring-1 ring-emerald-200">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
          Amount
        </p>
        <p className="text-sm sm:text-base font-extrabold text-emerald-800">
          {fmtMoney(price)}
        </p>
      </div>
    </div>
  </div>
);

const SkeletonCard = () => (
  <div className="space-y-3">
    <div className="h-24 rounded-3xl bg-slate-100 animate-pulse" />
    <div className="h-24 rounded-3xl bg-slate-100 animate-pulse" />
    <div className="h-24 rounded-3xl bg-slate-100 animate-pulse" />
  </div>
);

export default function UserProfile() {
  const { user, wallet, updateWallet } = useAuth();
  const userId = user?._id || user?.id;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [profile, setProfile] = useState({
    user: {},
    packages: [],
  });

  const totalAmount = Number(wallet?.cash ?? 0) + Number(wallet?.bonus ?? 0);

  const shownUser =
    profile.user && Object.keys(profile.user).length ? profile.user : user || {};

  const fullName = useMemo(() => {
    const u = shownUser || {};
    return u?.name || `${u?.first_name || ""} ${u?.last_name || ""}`.trim() || "User";
  }, [shownUser]);

  const email = shownUser?.email || "";

  const initials = (name) =>
    String(name || "User")
      .trim()
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      setError("userId is missing. Auth user is not ready or not provided.");
      return;
    }

    const controller = new AbortController();

    const fetchProfile = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await axiosInstance.get(`/user/user-profile/${userId}`, {
          signal: controller.signal,
        });

        const payload = pickPayload(res.data);

        const apiWallet = payload?.wallet || payload?.walletData;
        if (apiWallet) updateWallet(apiWallet);

        const rawPackages = payload?.packages || payload?.package || [];

        const packages = Array.isArray(rawPackages)
          ? rawPackages.map((p) => ({
              purchaseId: p?._id || p?.id,
              title: p?.package_name || p?.title || "Package",
              price: p?.package_price ?? p?.price ?? 0,
              purchasedAt: p?.createdAt || p?.purchasedAt,
            }))
          : [];

        setProfile({
          user: payload?.user || payload?.profile || payload?.userData || {},
          packages,
        });
      } catch (e) {
        if (e?.name === "CanceledError" || e?.name === "AbortError") return;

        setError(e?.response?.data?.message || "Profile API failed.");
        setProfile({ user: {}, packages: [] });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();

    return () => controller.abort();
  }, [userId, updateWallet]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* top background */}
      <div className="relative overflow-hidden">
        <div className="h-40 sm:h-52 bg-gradient-to-r from-teal-300 via-emerald-200 to-lime-200" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.45),transparent_28%)]" />
        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/20 blur-3xl" />
        <div className="absolute top-8 left-6 h-24 w-24 rounded-full bg-emerald-100/40 blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-50 to-transparent" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 -mt-16 sm:-mt-20 relative z-10 pb-10">
        {error ? (
          <div className="mb-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700 ring-1 ring-red-200 shadow-sm">
            {error}
          </div>
        ) : null}

        {/* profile hero card */}
        <div className="rounded-[28px] border border-white/70 bg-white/85 backdrop-blur-xl p-5 sm:p-7 shadow-[0_10px_40px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
              <div className="relative shrink-0">
                <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-slate-900 text-white grid place-items-center font-extrabold text-xl sm:text-2xl shadow-lg">
                  {initials(fullName)}
                </div>
                <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-500 ring-4 ring-white" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Pill tone="green">Active Profile</Pill>
                  <Pill tone="amber">{profile.packages.length} Packages</Pill>
                </div>

                <h1 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 truncate">
                  {fullName}
                </h1>

                <p className="mt-1 text-sm sm:text-base text-slate-600 truncate">
                  {email || "No email available"}
                </p>
              </div>
            </div>

           
          </div>
        </div>

        {/* stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <StatCard
            label="Wallet Balance"
            value={fmtMoney(totalAmount)}
            sub={`Cash: ${fmtMoney(wallet?.cash)} • Bonus: ${fmtMoney(wallet?.bonus)}`}
            accent="teal"
          />
          <StatCard
            label="Purchased Packages"
            value={profile.packages.length}
            sub="Total packages associated with this account."
            accent="amber"
          />
          
        </div>

        {/* packages section */}
        <div className="mt-6 rounded-[28px] bg-white p-5 sm:p-6 ring-1 ring-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Purchased Packages
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                All package purchases linked to this user account.
              </p>
            </div>

            <Pill tone="amber">{profile.packages.length} Total</Pill>
          </div>

          <div className="mt-5">
            {loading ? (
              <SkeletonCard />
            ) : profile.packages.length ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {profile.packages.map((p, i) => (
                  <PackageCard
                    key={p.purchaseId || i}
                    index={i}
                    title={p.title}
                    price={p.price}
                    purchasedAt={p.purchasedAt}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-slate-200 grid place-items-center text-slate-500 font-bold">
                  0
                </div>
                <h3 className="text-base font-bold text-slate-800">
                  No packages purchased yet
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  This user has not purchased any packages so far.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}