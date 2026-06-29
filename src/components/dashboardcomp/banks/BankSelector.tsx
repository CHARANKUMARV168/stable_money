import { useState, useRef, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:8000";

import type { Bank, BankSelectorProps } from "./types";

/**
 * BankSelector
 *
 * Props:
 *   gender  — one of: "men" | "women" | "senior-men" | "senior-women"
 *             (matches the values coming from GenderSelector)
 *
 * The component derives `api_gender` and `is_senior` from that single prop
 * so the parent never has to think about the API shape.
 */
export default function BankSelector({
  label,
  gender,
  value,
  onChange,
  selectedBanks,
}: BankSelectorProps) {
  const [open, setOpen]         = useState<boolean>(false);
  //const [selected, setSelected] = useState<Bank | null>(null);
  const [banks, setBanks]       = useState<Bank[]>([]);
  const [loading, setLoading]   = useState<boolean>(false);
  const [error, setError]       = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);

  // ── Derive API params from the single gender prop ────────────────────────
  const isSenior   = gender.startsWith("senior");
  const apiGender  = isSenior ? gender.replace("senior-", "") : gender;
  // apiGender will be "men" or "women"; isSenior true/false

  // ── Fetch bank list whenever gender prop changes ─────────────────────────
  const fetchBanks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        gender:    apiGender,
        is_senior: String(isSenior),
      });
      const res  = await fetch(`${API_BASE}/api/v1/fd/banks/list?${params}`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const json = await res.json();
      setBanks(json.data);

      // Keep selected bank in sync — refresh its ROI for the new category
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred");
    } finally {
      setLoading(false);
    }
  }, [apiGender, isSenior, value, onChange]);

  useEffect(() => {
    fetchBanks();
  }, [fetchBanks]);

  // ── Close dropdown on outside click ─────────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (bank : Bank) => {
    onChange(bank);
    setOpen(false);
  };

  const availableBanks = banks.filter(
  (bank) =>
    !selectedBanks.includes(bank.bank_name) ||
    bank.bank_name === value?.bank_name
  );

  
  return (
    <div ref={containerRef} style={{ position: "relative" }}>

      {/* ── Main Pill Card ───────────────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          background: "#FFF8DC",  // light blue color of the bank card
          borderRadius: "24px",
          padding: "14px 24px 14px 16px",
          width: "340px",
          boxSizing: "border-box",
          boxShadow:  "0 4px 16px rgba(255,220,100,0.35)", // box shadow
          userSelect: "none",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
        }}
      >
        {/* Arrow trigger */}
        <button
          onClick={() => setOpen((v) => !v)}
          title="Choose bank"
          style={{
            background: "none",
            border: "none",
            padding: "2px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            opacity: 0.75,
            transition: "opacity 0.15s",
            outline: "none",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.75")}
        >
          <svg
            width="18" height="18" viewBox="0 0 18 18" fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{
              transform: open ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease",
            }}
          >
            <path d="M6 3.5L12.5 9L6 14.5" stroke="#8B7A2E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* Bank logo circle */}
        <div
          style={{
            width: "58px",
            height: "58px",
            borderRadius: "50%",
            background: "rgba(180,140,0,0.15)", 
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            overflow: "hidden",
          }}
        >
          {value ? (
            <img
              src={value.logo_path}
              alt={value.bank_name}
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "50%",
                objectFit: "contain",
                background: "#fff",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              }}
              onError={(e) => {
                const img = e.currentTarget;
                img.style.display = "none";

                const fallback = img.nextElementSibling as HTMLElement | null;
                if (fallback) {
                  fallback.style.display = "flex";
                }
              }}
            />
          ) : null}

          {/* Initials fallback for pill card (shown when no logo or no selection) */}
          <div
            style={{
              display: value ? "none" : "flex",
              width: "42px",
              height: "42px",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="10" width="18" height="11" rx="2" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
              <path d="M12 3L21 10H3L12 3Z" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinejoin="round"/>
              <line x1="7" y1="14" x2="7" y2="21" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
              <line x1="12" y1="14" x2="12" y2="21" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
              <line x1="17" y1="14" x2="17" y2="21" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
            </svg>
          </div>
        </div>

        {/* ROI + bank name */}
        <div style={{ flex: 1 }}>
          <p style={{
            margin: 0,
            fontSize: "10px",
            color: "rgba(100,80,0,0.6)",
            textTransform: "uppercase",
            letterSpacing: "0.8px",
            fontWeight: 500,
          }}>
            Rate of Interest
          </p>
          <p style={{
            margin: "3px 0 0",
            fontSize: value ? "18px" : "14px",
            fontWeight: value ? 700 : 400,
            color: value ? "#5C4A00" : "rgba(100,80,0,0.4)",
            letterSpacing: value ? "-0.3px" : "0",
            transition: "all 0.2s",
          }}>
            {value ? `${value.roi.toFixed(2)}% p.a.` : "Select a bank"}
          </p>
          {value && (
            <p style={{
              margin: "2px 0 0",
              fontSize: "11px",
              color: "rgba(100,80,0,0.55)", 
              fontWeight: 400,
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              maxWidth: "160px",
            }}>
              {value.bank_name}
            </p>
          )}
        </div>
      </div>

      {/* ── Dropdown ────────────────────────────────────────────────────────── */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 10px)",
            left: 0,
            width: "340px",
            background: "#fff",
            borderRadius: "16px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.14), 0 1px 4px rgba(0,0,0,0.08)",
            zIndex: 100,
            animation: "slideDown 0.18s ease",
            maxHeight: "380px",
            overflowY: "auto",
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
          }}
        >
          {/* Sticky header */}
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 16px 8px",
            borderBottom: "1px solid #f0f0f0",
            position: "sticky",
            top: 0,
            background: "#fff",
            zIndex: 1,
          }}>
            <span style={{ fontSize: "11px", color: "#aaa", fontWeight: 600, letterSpacing: "0.6px", textTransform: "uppercase" }}>
             {label}
            </span>
            <span style={{ fontSize: "11px", color: "#aaa", fontWeight: 600, letterSpacing: "0.6px", textTransform: "uppercase" }}>
              ROI
            </span>
          </div>

          {/* States: loading / error / empty / list */}
          {loading ? (
            <div style={{ padding: "24px 16px", textAlign: "center", color: "#aaa", fontSize: "13px" }}>
              Loading banks…
            </div>
          ) : error ? (
            <div style={{ padding: "24px 16px", textAlign: "center", color: "#e55", fontSize: "13px" }}>
              {error}
            </div>
          ) : banks.length === 0 ? (
            <div style={{ padding: "24px 16px", textAlign: "center", color: "#aaa", fontSize: "13px" }}>
              No banks found.
            </div>
          ) : (
            availableBanks.map((bank) => {
              const isActive = value?.bank_name === bank.bank_name;
              return (
                <button
                  key={bank.bank_name}
                  onClick={() => handleSelect(bank)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    width: "100%",
                    padding: "9px 16px",
                    background: isActive ? "#EBF6FD" : "none",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "background 0.12s",
                    boxSizing: "border-box",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = "#f7fbff";
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = "none";
                  }}
                >
                  {/* Logo with initials fallback */}
                  <div style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "50%",
                    background: "#f0f0f0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    overflow: "hidden",
                    position: "relative",
                  }}>
                    <img
                      src={bank.logo_path}
                      alt={bank.bank_name}
                      style={{ width: "34px", height: "34px", objectFit: "contain", borderRadius: "50%" }}
                      onError={(e) => {
                        const img = e.currentTarget;
                        img.style.display = "none";

                        const parent = img.parentElement;
                        const fb = parent?.querySelector("[data-fallback]") as HTMLElement | null;

                        if (fb) {
                          fb.style.display = "flex";
                        }
                      }}
                    />
                    <span
                      data-fallback
                      style={{
                        display: "none",
                        position: "absolute",
                        inset: 0,
                        alignItems: "center",
                        justifyContent: "center",
                        background: "#ebf3bb",
                        color: "#fff",
                        fontSize: "10px",
                        fontWeight: 700,
                        borderRadius: "50%",
                      }}
                    >
                      {bank.bank_name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                    </span>
                  </div>

                  {/* Name + partner badge */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{
                      fontSize: "13px",
                      color: "#1a1a2e",
                      fontWeight: isActive ? 600 : 400,
                      display: "block",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                    }}>
                      {bank.bank_name}
                    </span>
                    {bank.is_integrated && (
                      <span style={{
                        fontSize: "9px",
                        fontWeight: 600,
                        color: "#2da44e",
                        background: "#e6f4ea",
                        borderRadius: "4px",
                        padding: "1px 5px",
                        letterSpacing: "0.4px",
                        textTransform: "uppercase",
                      }}>
                        Partner
                      </span>
                    )}
                  </div>

                  {/* ROI badge */}
                  <span style={{
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#1E90FF",
                    background: "#EBF4FF",
                    padding: "3px 8px",
                    borderRadius: "6px",
                    letterSpacing: "0.3px",
                    flexShrink: 0,
                  }}>
                    {bank.roi.toFixed(2)}%
                  </span>
                </button>
              );
            })
          )}

          <style>{`
            @keyframes slideDown {
              from { opacity: 0; transform: translateY(-6px); }
              to   { opacity: 1; transform: translateY(0); }
            }
          `}</style>
        </div>
      )}
    </div>
  );
}
