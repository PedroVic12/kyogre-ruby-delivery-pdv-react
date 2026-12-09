import { ImageResponse } from "next/og";

export const alt = "Bix Rio — hamburgueria 24 horas em Copacabana";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        alignItems: "center",
        background: "linear-gradient(135deg, #fff7f2 0%, #ffe1ed 100%)",
        display: "flex",
        gap: 72,
        height: "100%",
        padding: "64px",
        width: "100%",
      }}
    >
      <div
        style={{
          alignItems: "center",
          backgroundColor: "#ff2e88",
          borderRadius: 88,
          display: "flex",
          height: 430,
          justifyContent: "center",
          width: 430,
        }}
      >
        <div style={{ alignItems: "center", display: "flex", flexDirection: "column", gap: 13 }}>
          <div
            style={{
              backgroundColor: "#ffcf70",
              border: "8px solid #fff7f2",
              borderRadius: "120px 120px 36px 36px",
              height: 82,
              width: 230,
            }}
          />
          <div style={{ backgroundColor: "#fff7f2", borderRadius: 12, height: 18, width: 250 }} />
          <div
            style={{
              backgroundColor: "#7a3d25",
              border: "7px solid #fff7f2",
              borderRadius: 24,
              height: 43,
              width: 250,
            }}
          />
          <div style={{ backgroundColor: "#82bd63", borderRadius: 12, height: 15, width: 232 }} />
          <div
            style={{
              backgroundColor: "#ffcf70",
              border: "7px solid #fff7f2",
              borderRadius: "18px 18px 60px 60px",
              height: 47,
              width: 230,
            }}
          />
        </div>
      </div>
      <div style={{ color: "#17121f", display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ color: "#d6176b", fontSize: 74, fontWeight: 800, letterSpacing: -3 }}>
          BIX RIO
        </div>
        <div style={{ fontSize: 37, fontWeight: 700, lineHeight: 1.2, marginTop: 16 }}>
          Hamburgueria artesanal
        </div>
        <div style={{ fontSize: 32, marginTop: 14 }}>Aberta 24 horas em Copacabana</div>
        <div style={{ color: "#5c5260", fontSize: 25, marginTop: 26 }}>
          Delivery · retirada · Rua Santa Clara, 118
        </div>
      </div>
    </div>,
    size,
  );
}
