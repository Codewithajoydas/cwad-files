import { ImageResponse } from "next/og";

export const alt = "CWAD Files — 100% Client-Side File Toolkit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
    return new ImageResponse(
        <div
            style={{
                height: "100%",
                width: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                backgroundColor: "#09090b",
                color: "#fafafa",
                padding: "64px",
            }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
                <svg
                    width="48"
                    height="48"
                    viewBox="0 0 100 100"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path d="M0 0H46V20H20V80H46V100H0V0Z" fill="#FACC15" />
                    <path
                        d="M54 0H100V20H74V40H94V60H74V100H54V0Z"
                        fill="#FACC15"
                    />
                </svg>
                <span style={{ fontSize: 30, fontWeight: 700 }}>
                    CWAD Files
                </span>
            </div>

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "18px",
                }}
            >
                <div
                    style={{
                        fontSize: 66,
                        fontWeight: 700,
                        letterSpacing: "-0.03em",
                        lineHeight: 1.1,
                    }}
                >
                    Local File Utilities
                </div>
                <div style={{ fontSize: 28, color: "#a1a1aa" }}>
                    Convert, compress, merge, and inspect files directly in your
                    browser.
                </div>
            </div>

            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    borderTop: "1px solid #27272a",
                    paddingTop: "24px",
                    fontSize: 20,
                    color: "#71717a",
                }}
            >
                <span>Video • Audio • Archive • Spreadsheet • Data</span>
                <span style={{ color: "#FACC15" }}>Zero Uploads</span>
            </div>
        </div>,
        { ...size },
    );
}
