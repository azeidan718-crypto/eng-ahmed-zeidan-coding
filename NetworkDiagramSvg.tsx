"use client";

import React from "react";
import type { VideoScene } from "@/db/schema";

export default function NetworkDiagramSvg({
  type,
}: {
  type?: VideoScene["diagramType"];
}) {
  if (type === "osi-layers") {
    const layers = [
      { n: 7, name: "Application (HTTP, DNS)", color: "#22D3EE" },
      { n: 6, name: "Presentation (TLS/SSL)", color: "#38BDF8" },
      { n: 5, name: "Session (Auth/Sockets)", color: "#60A5FA" },
      { n: 4, name: "Transport (TCP / UDP)", color: "#818CF8" },
      { n: 3, name: "Network (IP / Router)", color: "#A78BFA" },
      { n: 2, name: "Data Link (MAC / Switch)", color: "#34D399" },
      { n: 1, name: "Physical (Fiber / Wi-Fi)", color: "#10B981" },
    ];
    return (
      <div className="w-full max-w-md mx-auto space-y-1.5" dir="ltr">
        {layers.map((l) => (
          <div
            key={l.n}
            className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-900/90 px-3.5 py-1.5 text-xs shadow-sm"
          >
            <span className="font-mono font-bold" style={{ color: l.color }}>
              Layer {l.n}
            </span>
            <span className="font-mono text-slate-200">{l.name}</span>
          </div>
        ))}
      </div>
    );
  }

  if (type === "tcp-handshake") {
    return (
      <div dir="ltr" className="w-full">
      <svg viewBox="0 0 480 210" className="w-full max-w-lg mx-auto">
        <rect x="20" y="20" width="110" height="42" rx="10" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
        <text x="75" y="46" fill="#E2E8F0" fontSize="13" textAnchor="middle" fontWeight="bold">Client</text>

        <rect x="350" y="20" width="110" height="42" rx="10" fill="#0F172A" stroke="#818CF8" strokeWidth="2" />
        <text x="405" y="46" fill="#E2E8F0" fontSize="13" textAnchor="middle" fontWeight="bold">Server</text>

        <line x1="75" y1="62" x2="75" y2="195" stroke="#334155" strokeWidth="2" strokeDasharray="4 4" />
        <line x1="405" y1="62" x2="405" y2="195" stroke="#334155" strokeWidth="2" strokeDasharray="4 4" />

        <path d="M 80 86 L 395 110" stroke="#22D3EE" strokeWidth="2.5" markerEnd="url(#arrowCyan)" />
        <rect x="175" y="75" width="130" height="22" rx="6" fill="#083344" />
        <text x="240" y="90" fill="#67E8F9" fontSize="11" textAnchor="middle">1. SYN (Seq=x)</text>

        <path d="M 400 125 L 85 148" stroke="#818CF8" strokeWidth="2.5" />
        <rect x="160" y="116" width="160" height="22" rx="6" fill="#1E1B4B" />
        <text x="240" y="131" fill="#C7D2FE" fontSize="11" textAnchor="middle">2. SYN-ACK (Ack=x+1)</text>

        <path d="M 80 164 L 395 186" stroke="#10B981" strokeWidth="2.5" />
        <rect x="175" y="155" width="130" height="22" rx="6" fill="#064E3B" />
        <text x="240" y="170" fill="#6EE7B7" fontSize="11" textAnchor="middle">3. ACK (Connected)</text>
      </svg>
      </div>
    );
  }

  if (type === "neural-net") {
    return (
      <div dir="ltr" className="w-full">
      <svg viewBox="0 0 480 210" className="w-full max-w-lg mx-auto">
        {[55, 105, 155].map((y, i) => (
          <g key={`in-${i}`}>
            {[45, 90, 135, 175].map((hy, j) => (
              <line key={`l1-${i}-${j}`} x1="90" y1={y} x2="240" y2={hy} stroke="#22D3EE" strokeOpacity="0.35" strokeWidth="1.5" />
            ))}
            <circle cx="90" cy={y} r="14" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
            <text x="90" y={y + 4} fill="#67E8F9" fontSize="10" textAnchor="middle">X{i + 1}</text>
          </g>
        ))}
        {[45, 90, 135, 175].map((hy, j) => (
          <g key={`hid-${j}`}>
            {[80, 135].map((oy, k) => (
              <line key={`l2-${j}-${k}`} x1="240" y1={hy} x2="390" y2={oy} stroke="#818CF8" strokeOpacity="0.45" strokeWidth="1.5" />
            ))}
            <circle cx="240" cy={hy} r="14" fill="#0F172A" stroke="#818CF8" strokeWidth="2" />
            <text x="240" y={hy + 4} fill="#C7D2FE" fontSize="10" textAnchor="middle">H{j + 1}</text>
          </g>
        ))}
        {[80, 135].map((oy, k) => (
          <g key={`out-${k}`}>
            <circle cx="390" cy={oy} r="16" fill="#0F172A" stroke="#10B981" strokeWidth="2.5" />
            <text x="390" y={oy + 4} fill="#6EE7B7" fontSize="10" textAnchor="middle">Y{k + 1}</text>
          </g>
        ))}
        <text x="90" y="198" fill="#94A3B8" fontSize="10" textAnchor="middle">Input Layer</text>
        <text x="240" y="198" fill="#94A3B8" fontSize="10" textAnchor="middle">Hidden (ReLU)</text>
        <text x="390" y="198" fill="#94A3B8" fontSize="10" textAnchor="middle">Output</text>
      </svg>
      </div>
    );
  }

  // Unified high-tech architecture flow for routing, firewall-vpn, sdn-cloud, socket-flow, llm-pipeline, multi-lang-ai
  const flowLabels: Record<string, [string, string, string]> = {
    "routing-table": ["VLAN 10 / 20", "802.1Q Trunk", "L3 OSPF Router"],
    "firewall-vpn": ["Packet Stream", "AI NGFW + DPI", "IPSec Encrypted VPN"],
    "sdn-cloud": ["App Policy API", "SDN AI Controller", "5G / Cloud Switches"],
    "socket-flow": ["socket() + bind()", "listen() + accept()", "Full-Duplex Data"],
    "llm-pipeline": ["User Prompt", "AI Inference Engine", "WebSocket Token Stream"],
    "multi-lang-ai": ["Python / PyTorch", "ONNX / LibTorch", "Rust / C++ / Go / JS"],
  };
  const [a, b, c] = flowLabels[type || "sdn-cloud"] || [
    "Input Layer",
    "AI Core Engine",
    "Network Output",
  ];

  return (
    <div dir="ltr" className="w-full">
    <svg viewBox="0 0 480 180" className="w-full max-w-lg mx-auto">
      <rect x="20" y="60" width="120" height="60" rx="12" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
      <text x="80" y="94" fill="#E2E8F0" fontSize="11" textAnchor="middle" fontWeight="bold">{a}</text>

      <line x1="140" y1="90" x2="180" y2="90" stroke="#22D3EE" strokeWidth="2.5" strokeDasharray="5 3" />

      <rect x="180" y="50" width="130" height="80" rx="14" fill="#172554" stroke="#818CF8" strokeWidth="2.5" />
      <text x="245" y="94" fill="#C7D2FE" fontSize="11" textAnchor="middle" fontWeight="bold">{b}</text>

      <line x1="310" y1="90" x2="345" y2="90" stroke="#10B981" strokeWidth="2.5" strokeDasharray="5 3" />

      <rect x="345" y="60" width="120" height="60" rx="12" fill="#0F172A" stroke="#10B981" strokeWidth="2" />
      <text x="405" y="94" fill="#6EE7B7" fontSize="11" textAnchor="middle" fontWeight="bold">{c}</text>
    </svg>
    </div>
  );
}
