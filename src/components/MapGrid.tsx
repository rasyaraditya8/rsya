/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { MapNode, MapZoneType } from "../types";
import { MapPin, Lock, CheckCircle2, Compass, AlertTriangle, Coins, Sparkles, UserCheck } from "lucide-react";

interface MapGridProps {
  nodes: MapNode[];
  currentNodeId: string;
  onSelectNode: (nodeId: string) => void;
  playerLevel: number;
}

export default function MapGrid({
  nodes,
  currentNodeId,
  onSelectNode,
  playerLevel,
}: MapGridProps) {
  // Retrieve zone descriptions / colors
  const getZoneStyle = (zone: MapZoneType) => {
    switch (zone) {
      case "desa":
        return { text: "text-emerald-400 font-bold", bg: "bg-emerald-950/50 border-emerald-800/80" };
      case "hutan":
        return { text: "text-green-450 font-semibold", bg: "bg-green-950/40 border-green-800/70" };
      case "rawa":
        return { text: "text-teal-400 font-semibold", bg: "bg-teal-950/40 border-teal-800/70" };
      case "gua":
        return { text: "text-slate-400 font-semibold", bg: "bg-indigo-950/40 border-indigo-900/40" };
      case "puncak":
        return { text: "text-red-400 font-extrabold", bg: "bg-red-950/40 border-red-900/70" };
      default:
        return { text: "text-slate-300", bg: "bg-slate-900 border-slate-700" };
    }
  };

  const getOverlayBackground = (zone: MapZoneType) => {
    switch (zone) {
      case "desa": return "bg-radial from-emerald-900/20 to-transparent";
      case "hutan": return "bg-radial from-green-900/15 to-transparent";
      case "rawa": return "bg-radial from-teal-900/15 to-transparent";
      case "gua": return "bg-radial from-indigo-900/20 to-transparent";
      case "puncak": return "bg-radial from-red-900/25 to-transparent";
    }
  };

  const selectedNode = nodes.find((n) => n.id === currentNodeId);

  return (
    <div id="adventure-map-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch w-full mb-6">
      {/* Visual Interactive Map Canvas (12 cols: 7 for canvas, 5 for description) */}
      <div className="lg:col-span-8 bg-slate-950/80 border border-slate-800/80 p-4 md:p-6 rounded-2xl relative overflow-hidden min-h-[360px] md:min-h-[440px] flex flex-col justify-between shadow-inner">
        {/* Radar grids overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(30,41,59,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(30,41,59,0.1)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

        {/* Ambient background glows depending on current zone */}
        {selectedNode && (
          <div className="absolute inset-0 transition-all duration-700 opacity-60 pointer-events-none">
            <div className={`w-full h-full ${getOverlayBackground(selectedNode.zone)}`} />
          </div>
        )}

        <div className="relative z-10 flex items-center justify-between border-b border-slate-800/50 pb-3 mb-2">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-indigo-400 animate-spin-slow" />
            <h3 className="text-sm font-extrabold tracking-widest text-slate-300 uppercase font-mono">
              Peta Jagat Nusantara
            </h3>
          </div>
          <p className="text-[11px] text-slate-400 font-sans hidden sm:block">
            Pilihlah lokasi yang sesuai tingkat kemampuanmu
          </p>
        </div>

        {/* The Node Grid Positioning System */}
        <div id="map-nodes-container" className="relative flex-1 min-h-[220px] md:min-h-[280px] w-full flex items-center justify-center my-4">
          {/* Connector Line Vectors using SVG in background */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none hidden sm:block z-0 opacity-40">
            {/* Draw lines between sequences of nodes */}
            {nodes.map((node, i) => {
              if (i === 0) return null;
              const prev = nodes[i - 1];
              return (
                <line
                  key={`line-${node.id}`}
                  x1={`${prev.x}%`}
                  y1={`${prev.y}%`}
                  x2={`${node.x}%`}
                  y2={`${node.y}%`}
                  stroke={node.isUnlocked ? "#4f46e5" : "#334155"}
                  strokeWidth={node.isUnlocked ? "2" : "1.5"}
                  strokeDasharray={node.isUnlocked ? "none" : "5,5"}
                  className="transition-all duration-500"
                />
              );
            })}
          </svg>

          {/* Interactive node elements */}
          {nodes.map((node) => {
            const isCurrent = node.id === currentNodeId;
            const isLocked = !node.isUnlocked;
            const levelWarning = playerLevel < node.recommendedLevel;

            // Define node style markers
            let nodeBtnClass = "bg-slate-900 border-slate-800 text-slate-500 shadow-md";
            if (isCurrent) {
              nodeBtnClass = "bg-indigo-600 border-white text-white drop-shadow-[0_0_8px_rgba(99,102,241,0.6)] animate-pulse scale-110 z-20";
            } else if (!isLocked) {
              nodeBtnClass = "bg-slate-800 border-slate-600 text-indigo-300 hover:scale-105 hover:bg-slate-700/80 hover:border-indigo-500 z-10 cursor-pointer";
            }

            return (
              <button
                key={node.id}
                id={`map-node-${node.id}`}
                onClick={() => node.isUnlocked && onSelectNode(node.id)}
                disabled={isLocked && !isCurrent}
                className={`absolute transition-all duration-300 p-2.5 rounded-full border-2 flex items-center justify-center font-sans ${nodeBtnClass}`}
                style={{
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                title={`${node.name} (Rekomendasi Lv. ${node.recommendedLevel})`}
              >
                {isLocked ? (
                  <Lock className="h-4 w-4 text-slate-600" />
                ) : node.zone === "desa" ? (
                  <UserCheck className="h-4 w-4" />
                ) : node.bossId ? (
                  <AlertTriangle className="h-4 w-4 text-red-400" />
                ) : (
                  <MapPin className="h-4 w-4" />
                )}

                {/* Small indicator label for larger screen */}
                <span className="hidden md:block absolute top-10 text-[10px] whitespace-nowrap bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-slate-300 font-medium">
                  {node.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Legend Panel */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-400 mt-2 bg-slate-950 border border-slate-900/60 p-2 rounded-lg justify-center relative z-10 font-mono">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 border border-white"></span> Posisi Kamu
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-600"></span> Lokasi Terbuka
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
              <Lock className="h-1.5 w-1.5 text-slate-600" />
            </span> Lokasi Terkunci
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 text-red-500 font-extrabold flex items-center justify-center">⚠️</span> Daerah Bahaya / Bos Naga
          </div>
        </div>
      </div>

      {/* Details Side Panel of the Selected/Highlighted Node */}
      {selectedNode ? (
        <div id="selected-node-details" className="lg:col-span-4 bg-slate-900/95 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-md uppercase tracking-wide bg-slate-950 ${getZoneStyle(selectedNode.zone).bg}`}>
                Zona: {selectedNode.zone}
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Lvl Rekomendasi: <span className={playerLevel < selectedNode.recommendedLevel ? "text-amber-500 font-extrabold" : "text-emerald-400 font-extrabold"}>{selectedNode.recommendedLevel}</span>
              </span>
            </div>

            <h4 id="node-name-heading" className="text-xl font-extrabold font-sans text-white tracking-tight leading-none mb-2">
              {selectedNode.name}
            </h4>

            <p className="text-slate-300 text-xs leading-relaxed mb-4 p-3 bg-slate-950/40 border border-slate-950 rounded-xl">
              {selectedNode.description}
            </p>

            {/* Special Spot Elements (Chests/Merchants) */}
            {(selectedNode.hasMerchant || selectedNode.hasChest || selectedNode.bossId) && (
              <div className="space-y-2 mb-4">
                <p className="text-[10px] text-slate-400 font-bold uppercase font-mono mb-1">Fitur Area:</p>
                {selectedNode.hasMerchant && (
                  <div className="flex items-center gap-2 text-xs text-amber-305 p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                    <span className="text-amber-400 font-bold">🏪 Kedai Dagang</span> - Tersedia pedagang keliling untuk belanja ramuan dan senjata.
                  </div>
                )}
                {selectedNode.hasChest && !selectedNode.isCompleted && (
                  <div className="flex items-center gap-2 text-xs text-emerald-350 p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg animate-pulse">
                    <Sparkles className="h-3 w-3 text-emerald-400" />
                    <span><strong className="text-emerald-400">Harta Karun Terdeteksi</strong> - Temukan peti tersembunyi berisikan koin!</span>
                  </div>
                )}
                {selectedNode.bossId && (
                  <div className="flex items-center gap-2 text-xs text-red-400 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <AlertTriangle className="h-4 w-4 animate-bounce text-red-500" />
                    <span><strong className="text-red-500 uppercase">Sarang Naga Bara</strong> - Berbahaya! Jangan masuk sebelum siap tempur.</span>
                  </div>
                )}
              </div>
            )}

            {/* Monsters spawn information */}
            {selectedNode.enemies.length > 0 && (
              <div className="mt-2 mb-4 p-3 bg-slate-950/20 border border-slate-800/80 rounded-xl">
                <p className="text-[10px] text-slate-400 font-bold uppercase font-mono mb-2">Hama Daerah Sekitar:</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.enemies.map((eId) => (
                    <span key={eId} className="text-[10px] px-2 py-1 bg-slate-950 border border-slate-850 rounded font-sans text-slate-300 capitalize font-medium">
                      💀 {eId.replace("_", " ")}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/50">
            {playerLevel < selectedNode.recommendedLevel && (
              <div className="mb-3 flex items-center gap-1.5 p-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-lg text-[11px] font-sans">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>Rekomendasi level petualanganmu belum mencukupi! Area ini sangat menantang.</span>
              </div>
            )}

            <div className="bg-indigo-600/15 border border-indigo-700/30 p-3 rounded-xl flex items-center justify-between text-xs">
              <span className="text-slate-300 font-sans font-medium">Status Perjalanan</span>
              <span className="text-indigo-400 font-bold font-mono">
                {selectedNode.zone === "desa" ? "Daerah Aman" : "Siap Berpetualang"}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-center text-center text-slate-500 font-sans">
          Pilihlah salah satu daerah pada peta untuk melihat rincian petualangan secara menyeluruh.
        </div>
      )}
    </div>
  );
}
