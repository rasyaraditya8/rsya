/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Item, PlayerStats } from "../types";
import { Sword, Shield, Heart, Zap, Award, Sparkles, AlertCircle, RefreshCw } from "lucide-react";

interface InventoryViewProps {
  playerStats: PlayerStats;
  inventory: Item[];
  onEquipItem: (itemId: string) => void;
  onUseItem: (itemId: string) => void;
  onAllocateStat: (statName: "str" | "int" | "agi") => void;
}

export default function InventoryView({
  playerStats,
  inventory,
  onEquipItem,
  onUseItem,
  onAllocateStat,
}: InventoryViewProps) {
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  // Separate equipped vs unequipped or bag items
  const weapons = inventory.filter((item) => item.type === "weapon");
  const armor = inventory.filter((item) => item.type === "armor");
  const consumables = inventory.filter(
    (item) => (item.type === "potion_hp" || item.type === "potion_mp") && (item.quantity ?? 0) > 0
  );

  return (
    <div id="inventory-screen" className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full mb-6">
      
      {/* 1. CHARACTER STATS & UPGRADE COLUMN (Left - 5 columns) */}
      <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-2xl shadow-xl">
        <h3 className="text-sm font-extrabold font-mono text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-slate-800 pb-2">
          <Award className="h-4 w-4 text-amber-500" /> Atribut & Statistik
        </h3>

        {/* Level Up points indicator */}
        {playerStats.statPoints > 0 && (
          <div className="p-3 bg-amber-500/15 border border-amber-500/20 text-amber-400 rounded-xl text-xs font-semibold mb-4 flex items-center gap-2 animate-pulse">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>Tersedia {playerStats.statPoints} poin latih! Naikkan kekuatan heromu sekarang.</span>
          </div>
        )}

        {/* Dynamic primary attributes */}
        <div className="space-y-4">
          
          {/* STRENGTH */}
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-orange-400 font-bold text-xs flex items-center gap-1">💪 Kekuatan (STR)</span>
                <span className="text-sm font-mono font-bold text-white">{playerStats.str}</span>
              </div>
              <p className="text-[10px] text-slate-450 mt-1 max-w-xs leading-tight">
                Meningkatkan batas maksimal darah (+1 HP) serta menambah kekuatan sabetan fisik senjata (+0.5 dmg).
              </p>
            </div>
            {playerStats.statPoints > 0 && (
              <button
                onClick={() => onAllocateStat("str")}
                className="w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-505 text-white flex items-center justify-center font-bold text-lg active:scale-90 transition-all cursor-pointer shadow-md"
              >
                +
              </button>
            )}
          </div>

          {/* INTELLIGENCE */}
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-blue-400 font-bold text-xs flex items-center gap-1">🔮 Kecerdasan (INT)</span>
                <span className="text-sm font-mono font-bold text-white">{playerStats.int}</span>
              </div>
              <p className="text-[10px] text-slate-450 mt-1 max-w-xs leading-tight">
                Memperluas kapasitas sumur spiritual (+2 MP) serta mendongkrak kerusakan sihir guntur/api (+1.2 dmg).
              </p>
            </div>
            {playerStats.statPoints > 0 && (
              <button
                onClick={() => onAllocateStat("int")}
                className="w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-505 text-white flex items-center justify-center font-bold text-lg active:scale-90 transition-all cursor-pointer shadow-md"
              >
                +
              </button>
            )}
          </div>

          {/* AGILITY */}
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 flex items-center justify-between gap-4 font-sans">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">⚡ Kelincahan (AGI)</span>
                <span className="text-sm font-mono font-bold text-white">{playerStats.agi}</span>
              </div>
              <p className="text-[10px] text-slate-450 mt-1 max-w-xs leading-tight">
                Meningkatkan peluang menghindar dari tebasan musuh serta menambah persen kritikal fatal penyamun.
              </p>
            </div>
            {playerStats.statPoints > 0 && (
              <button
                onClick={() => onAllocateStat("agi")}
                className="w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-505 text-white flex items-center justify-center font-bold text-lg active:scale-90 transition-all cursor-pointer shadow-md"
              >
                +
              </button>
            )}
          </div>
        </div>

        {/* Level up metrics explained */}
        <div className="mt-6 p-4 bg-slate-950/30 rounded-xl border border-slate-850 text-[11px] text-slate-400 space-y-2">
          <p className="font-bold text-slate-300 flex items-center gap-1">👑 Ketentuan Naik Tingkat (Level):</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Menyelesaikan misi atau mengalahkan monster memberikan poin EXP ganjaran.</li>
            <li>Naik Level secara penuh memulihkan HP & MP milikmu ke batas maksimal secara otomatis.</li>
            <li>Setiap kenaikan level menghadiahkan <strong className="text-indigo-400">5 Poin Atribut</strong> untuk disalurkan ke bar di atas!</li>
          </ul>
        </div>
      </div>

      {/* 2. BAG/INVENTORY ITEMS BAG (Right - 7 columns) */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-extrabold font-mono text-slate-400 uppercase tracking-widest mb-4 flex items-center justify-between border-b border-slate-800 pb-2">
            <span>🎒 Tas Perlengkapan</span>
            <span className="text-xs text-slate-500 font-sans font-normal">Kapasitas Maks: Tanpa Batas</span>
          </h3>

          <div className="space-y-4">
            {/* Equipped summary row */}
            <div className="grid grid-cols-2 gap-3 mb-2">
              <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block mb-1">Pedang/Tongkat Utama</span>
                <p className="text-xs font-extrabold text-white truncate">
                  ⚔️ {inventory.find((i) => i.type === "weapon" && i.equipped)?.name ?? "Tangan Kosong"}
                </p>
              </div>
              <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block mb-1">Zirah Pelindung</span>
                <p className="text-xs font-extrabold text-white truncate">
                  🛡️ {inventory.find((i) => i.type === "armor" && i.equipped)?.name ?? "Tanpa Zirah"}
                </p>
              </div>
            </div>

            {/* Render Items grouped by Type */}
            <div className="space-y-3">
              {/* Weapons & Shields Group */}
              <div>
                <p className="text-[9px] text-slate-500 font-bold uppercase font-mono tracking-widest mb-2">Peralatan (Weapons & Armor)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[...weapons, ...armor].map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className={`p-2.5 bg-slate-950/40 hover:bg-slate-950/75 rounded-xl border flex items-center justify-between gap-2.5 transition-all text-left cursor-pointer ${
                        selectedItem?.id === item.id ? "border-indigo-500 bg-slate-950" : "border-slate-850"
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-100 truncate">{item.name}</span>
                          {item.equipped && (
                            <span className="px-1 py-0.5 rounded text-[8px] bg-emerald-950 text-emerald-400 font-mono font-bold shrink-0">
                              DIPAKAI
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-405 truncate">{item.description}</p>
                      </div>
                      
                      {/* Equip quick actions Button */}
                      {!item.equipped && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEquipItem(item.id);
                          }}
                          className="px-2.5 py-1 bg-slate-900 hover:bg-indigo-650 border border-slate-800 hover:border-indigo-550 rounded-lg text-[9px] font-bold text-slate-300 hover:text-white uppercase tracking-wider shrink-0 transition-colors cursor-pointer"
                        >
                          Pakai
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Potions group */}
              <div>
                <p className="text-[9px] text-slate-500 font-bold uppercase font-mono tracking-widest mb-2">Ramuan Kesehatan (Consumables)</p>
                {consumables.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {consumables.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setSelectedItem(item)}
                        className={`p-2.5 bg-slate-950/40 hover:bg-slate-950/75 rounded-xl border flex items-center justify-between gap-2.5 transition-all text-left cursor-pointer ${
                          selectedItem?.id === item.id ? "border-indigo-500 bg-slate-950" : "border-slate-850"
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-100 truncate">{item.name}</span>
                            <span className="px-1.5 bg-slate-900 rounded font-mono text-[9px] text-indigo-400 font-bold">
                              x{item.quantity}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-405 truncate">{item.description}</p>
                        </div>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onUseItem(item.id);
                          }}
                          className="px-2.5 py-1 bg-indigo-900/30 hover:bg-indigo-600 border border-indigo-850 hover:border-indigo-550 rounded-lg text-[9px] font-bold text-indigo-400 hover:text-white uppercase tracking-wider shrink-0 transition-colors cursor-pointer"
                        >
                          Minum
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-500 bg-slate-950/20 border border-slate-900 p-3 rounded-xl italic text-center">
                    Kamu tidak memiliki ramuan apapun di tasmu saat ini. Belilah di Desa Pangkal.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Selected Item detail card inside inventory */}
        {selectedItem && (
          <div className="mt-6 p-4 bg-slate-950 border border-slate-850 rounded-xl relative overflow-hidden flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{selectedItem.type === "weapon" ? "⚔️" : selectedItem.type === "armor" ? "🛡️" : "🧪"}</span>
                <h5 className="text-xs font-extrabold text-white capitalize">{selectedItem.name}</h5>
                <span className="text-[8px] bg-slate-900 border border-slate-800 text-slate-400 px-1 font-mono uppercase rounded">
                  {selectedItem.type.replace("potion_", "")}
                </span>
              </div>
              <p className="text-[11px] text-slate-350 italic">{selectedItem.description}</p>

              {/* Attributes modification details */}
              {selectedItem.statBonus && (
                <div className="flex gap-4 mt-2 text-[11px] font-semibold text-emerald-400">
                  {selectedItem.statBonus.atk && <span>⚔️ Atk +{selectedItem.statBonus.atk}</span>}
                  {selectedItem.statBonus.def && <span>🛡️ Def +{selectedItem.statBonus.def}</span>}
                  {selectedItem.statBonus.healAmount && <span>🧪 Pulih +{selectedItem.statBonus.healAmount}</span>}
                </div>
              )}
            </div>

            <div className="shrink-0 flex items-center justify-end">
              {selectedItem.type === "weapon" || selectedItem.type === "armor" ? (
                selectedItem.equipped ? (
                  <span className="px-4 py-1.5 rounded-lg text-xs font-bold text-slate-500 bg-slate-900/30 border border-slate-850 cursor-default">
                    Sedang Dipakai
                  </span>
                ) : (
                  <button
                    onClick={() => onEquipItem(selectedItem.id)}
                    className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-550 border border-indigo-550 rounded-xl text-xs font-bold text-white transition-colors cursor-pointer shadow-md shadow-indigo-650/10"
                  >
                    Pakai Sekarang
                  </button>
                )
              ) : (
                <button
                  onClick={() => onUseItem(selectedItem.id)}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-550 border border-indigo-550 rounded-xl text-xs font-bold text-white transition-colors cursor-pointer shadow-md shadow-indigo-650/10"
                >
                  Gunakan Ramuan
                </button>
              )}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
