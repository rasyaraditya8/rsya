/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Enemy, PlayerStats, Item } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Sword, Shield, Zap, Heart, Sparkles, BookOpen, AlertTriangle, Play } from "lucide-react";

interface CombatViewProps {
  enemy: Enemy;
  playerStats: PlayerStats;
  inventory: Item[];
  totalAtk: number;
  totalDef: number;
  onAttack: () => void;
  onCastSpell: (spellName: string, mpCost: number, dmg: number) => void;
  onUseItem: (itemId: string) => void;
  onFlee: () => void;
  combatHistory: string[];
  isPlayerTurn: boolean;
}

export default function CombatView({
  enemy,
  playerStats,
  inventory,
  totalAtk,
  totalDef,
  onAttack,
  onCastSpell,
  onUseItem,
  onFlee,
  combatHistory,
  isPlayerTurn,
}: CombatViewProps) {
  const [activeTab, setActiveTab] = useState<"actions" | "spells" | "potions">("actions");
  const [damageFlashes, setDamageFlashes] = useState<{ id: string; amount: number; type: "player" | "enemy" }[]>([]);

  // Get potions for mid-combat healing
  const potions = inventory.filter(
    (item) => (item.type === "potion_hp" || item.type === "potion_mp") && (item.quantity ?? 0) > 0
  );

  // Compute skill/spell metadata based on player class
  const getSpellsByClass = () => {
    switch (playerStats.classType) {
      case "Ksatria":
        return [
          {
            name: "Hantaman Perisai Baja",
            description: "Hantam musuh dengan perisaimu. Damage berlipat dari stat Pertahanan (Def).",
            mpCost: 6,
            dmg: Math.floor(10 + totalDef * 1.5),
            icon: Shield,
            color: "border-amber-500 bg-amber-950/20 text-amber-300 hover:bg-amber-950/40",
          },
          {
            name: "Tebasan Amukan Juang",
            description: "Keluarkan ayunan tebasan dahsyat dengan menggunakan ketahanan fisik murni.",
            mpCost: 10,
            dmg: Math.floor(18 + playerStats.str * 1.8),
            icon: Sword,
            color: "border-red-500 bg-red-950/20 text-red-300 hover:bg-red-950/40",
          },
        ];
      case "Penyihir":
        return [
          {
            name: "Bola Api Neraka",
            description: "Keluarkan pusaran api bersuhu tinggi. Dipicu kuat oleh atribut Kecerdasan (Int).",
            mpCost: 12,
            dmg: Math.floor(15 + playerStats.int * 2.8),
            icon: Sparkles,
            color: "border-orange-500 bg-orange-950/20 text-orange-300 hover:bg-orange-950/40",
          },
          {
            name: "Petir Penghakiman",
            description: "Sambaran guntur kilat mutlak. Penetrasi pertahanan musuh (Abaikan Def musuh).",
            mpCost: 16,
            dmg: Math.floor(25 + playerStats.int * 2.2),
            icon: Zap,
            color: "border-sky-500 bg-teal-950/20 text-sky-300 hover:bg-teal-950/40",
          },
        ];
      case "Pencuri":
        return [
          {
            name: "Tikaman Bayangan",
            description: "Serangan senyap dari balik butiran debu kotor. Damage murni dipicu Kelincahan (Agi).",
            mpCost: 8,
            dmg: Math.floor(12 + playerStats.agi * 2.2),
            icon: Sword,
            color: "border-emerald-500 bg-emerald-950/20 text-emerald-300 hover:bg-emerald-950/40",
          },
          {
            name: "Tusukan Beracun",
            description: "Racuni musuh dengan pisau balut getah pinus yang memberikan luka kritis.",
            mpCost: 12,
            dmg: Math.floor(16 + playerStats.agi * 1.7 + playerStats.str * 1.2),
            icon: Zap,
            color: "border-purple-500 bg-purple-950/20 text-purple-300 hover:bg-purple-950/40",
          },
        ];
      default:
        return [];
    }
  };

  const spells = getSpellsByClass();

  const triggerPlayerAttack = () => {
    if (!isPlayerTurn) return;
    onAttack();
  };

  const triggerSpellCast = (spellName: string, mpCost: number, dmg: number) => {
    if (!isPlayerTurn || playerStats.mp < mpCost) return;
    onCastSpell(spellName, mpCost, dmg);
  };

  return (
    <div id="combat-screen-card" className="w-full bg-slate-950/90 border border-slate-800 p-4 md:p-6 rounded-2xl relative overflow-hidden shadow-2xl mb-6">
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-slate-900/40 pointer-events-none"></div>

      {/* Arena Stage */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-slate-900/60 p-4 md:p-8 rounded-xl border border-slate-800 mb-6 min-h-[220px]">
        
        {/* PLAYER FIGHTER SIDE */}
        <motion.div
          id="combat-player-card"
          className="flex flex-col items-center justify-center p-4 bg-slate-950/60 border border-slate-800 rounded-xl relative overflow-hidden"
          animate={isPlayerTurn ? { scale: [1, 1.02, 1] } : {}}
          transition={{ repeat: Infinity, duration: 2.5 }}
        >
          <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] bg-indigo-600 text-white font-mono uppercase">
            Wira (Kamu)
          </div>

          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center border-2 border-indigo-500 mb-3 shadow-[0_0_12px_rgba(99,102,241,0.2)]">
            <UserCheckIcon classType={playerStats.classType} />
          </div>

          <h4 className="text-sm font-extrabold text-white font-sans">{playerStats.classType} • Lvl {playerStats.level}</h4>
          
          {/* Status Bars (Player) */}
          <div className="w-full mt-3 space-y-1.5">
            {/* HP */}
            <div className="text-[10px] text-slate-300 flex justify-between font-mono">
              <span>HP</span>
              <span>{playerStats.hp}/{playerStats.maxHp}</span>
            </div>
            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-red-500 h-full transition-all duration-300"
                style={{ width: `${Math.max(0, (playerStats.hp / playerStats.maxHp) * 100)}%` }}
              ></div>
            </div>

            {/* MP */}
            <div className="text-[10px] text-slate-350 flex justify-between font-mono">
              <span>MANA</span>
              <span>{playerStats.mp}/{playerStats.maxMp}</span>
            </div>
            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-blue-500 h-full transition-all duration-300"
                style={{ width: `${Math.max(0, (playerStats.mp / playerStats.maxMp) * 100)}%` }}
              ></div>
            </div>
          </div>
        </motion.div>

        {/* VS Divider badge */}
        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-slate-950 border border-slate-700 w-10 h-10 rounded-full flex items-center justify-center z-10 text-[10px] font-mono font-bold text-amber-500 hidden md:flex">
          VS
        </div>

        {/* ENEMY TARGET SIDE */}
        <motion.div
          id="combat-enemy-card"
          className={`flex flex-col items-center justify-center p-4 bg-slate-950/60 border rounded-xl relative overflow-hidden ${enemy.isBoss ? "border-red-950 shadow-lg shadow-red-950/10" : "border-slate-800"}`}
        >
          {enemy.isBoss && (
            <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] bg-red-600 text-white font-mono uppercase animate-pulse">
              BOS WILAYAH
            </div>
          )}

          <div className={`w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center border-2 mb-3 ${enemy.isBoss ? "border-red-500" : "border-slate-700"}`}>
            <EnemyIcon type={enemy.image ?? ""} />
          </div>

          <h4 className={`text-sm font-extrabold font-sans text-center ${enemy.isBoss ? "text-red-400" : "text-white"}`}>
            {enemy.name}
          </h4>
          <p className="text-[10px] text-slate-400 text-center font-sans tracking-tight leading-3 h-6 mt-0.5 line-clamp-2 px-2">
            {enemy.description}
          </p>

          {/* Status Bars (Enemy) */}
          <div className="w-full mt-3 space-y-1.5">
            {/* HP */}
            <div className="text-[10px] text-slate-300 flex justify-between font-mono">
              <span>HP TARGET</span>
              <span>{enemy.hp}/{enemy.maxHp}</span>
            </div>
            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${enemy.isBoss ? "bg-red-650" : "bg-red-500"}`}
                style={{ width: `${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%` }}
              ></div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Fight Toggles Menu / Interactive controls */}
      <div id="battle-controls" className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-12 flex space-x-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab("actions")}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-300 ${
              activeTab === "actions"
                ? "bg-slate-800 border-indigo-500 text-white"
                : "bg-slate-900/35 border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Serangan Biasa
          </button>
          <button
            onClick={() => setActiveTab("spells")}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-300 ${
              activeTab === "spells"
                ? "bg-slate-800 border-indigo-500 text-white"
                : "bg-slate-900/35 border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Kemampuan / Sihir
          </button>
          <button
            onClick={() => setActiveTab("potions")}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-300 ${
              activeTab === "potions"
                ? "bg-slate-800 border-indigo-500 text-white"
                : "bg-slate-900/35 border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Gunakan Ramuan ({potions.length})
          </button>
        </div>

        {/* LEFT COMP: TACTICAL CHOICE PANELS based on current active tabs */}
        <div id="combat-active-actions" className="lg:col-span-7">
          {!isPlayerTurn && (
            <div className="flex flex-col items-center justify-center py-10 bg-slate-900/50 border border-slate-900/80 rounded-xl">
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-indigo-500 mb-2"></div>
              <p className="text-xs text-slate-400 font-sans italic">Musuh sedang mempersiapkan gempuran balik...</p>
            </div>
          )}

          {isPlayerTurn && activeTab === "actions" && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/40 border border-slate-850 rounded-xl flex items-center justify-between gap-4">
                <div>
                  <h5 className="text-xs font-extrabold text-white flex items-center gap-1.5">
                    <Sword className="h-3.5 w-3.5 text-indigo-400" /> Tebasan Normal
                  </h5>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-sm">
                    Serang musuh dengan senjata utama. Meningkatkan peluang melukai lawan tanpa menghabiskan energi mana.
                  </p>
                </div>
                <button
                  onClick={triggerPlayerAttack}
                  className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 active:scale-95 text-xs text-white uppercase font-bold tracking-widest rounded-xl transition-all shadow-md shadow-indigo-650/10 cursor-pointer"
                >
                  Serang ({totalAtk} ATK)
                </button>
              </div>

              <div className="p-4 bg-slate-900/20 border border-slate-850 rounded-xl flex items-center justify-between gap-4">
                <div>
                  <h5 className="text-xs font-extrabold text-orange-400 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5" /> Mundur & Kabur
                  </h5>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-sm">
                    Mencoba melarikan diri ke Desa Pangkal yang aman jikalau kondisi tubuhmu sekarat. Peluang kabur dihargai Kelincahan (Agi).
                  </p>
                </div>
                <button
                  onClick={onFlee}
                  className="px-6 py-2 bg-slate-900 border border-slate-700 hover:bg-slate-800 text-xs text-slate-300 font-bold tracking-wide rounded-xl transition-all hover:border-red-500/50 hover:text-red-400 cursor-pointer"
                >
                  Kabur
                </button>
              </div>
            </div>
          )}

          {isPlayerTurn && activeTab === "spells" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {spells.map((spell, idx) => {
                const hasMana = playerStats.mp >= spell.mpCost;
                const SpellIcon = spell.icon;

                return (
                  <button
                    key={idx}
                    onClick={() => hasMana && triggerSpellCast(spell.name, spell.mpCost, spell.dmg)}
                    disabled={!hasMana}
                    className={`p-3 border rounded-xl flex flex-col justify-between text-left transition-all duration-300 min-h-[110px] relative ${
                      hasMana
                        ? spell.color + " text-white cursor-pointer hover:border-white/40"
                        : "opacity-45 bg-slate-950 border-slate-900 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-extrabold flex items-center gap-1">
                          <SpellIcon className="h-3.5 w-3.5" /> {spell.name}
                        </span>
                        <span className="text-[10px] bg-slate-950/80 px-1.5 py-0.5 rounded font-mono font-bold text-sky-450">
                          {spell.mpCost} MP
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-tight">
                        {spell.description}
                      </p>
                    </div>

                    <div className="mt-2 text-xs font-bold font-mono">
                      Estimasi: <span className="text-emerald-400">+{spell.dmg} Damage</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {isPlayerTurn && activeTab === "potions" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {potions.length > 0 ? (
                potions.map((potion) => (
                  <div
                    key={potion.id}
                    className="p-3 bg-slate-900/30 border border-slate-800 hover:border-indigo-500/50 rounded-xl flex items-center justify-between transition-all"
                  >
                    <div>
                      <h6 className="text-xs font-bold text-slate-200">{potion.name}</h6>
                      <p className="text-[10px] text-slate-400 mt-1 font-sans">
                        Sisa stok: <span className="text-indigo-400 font-semibold font-mono">{potion.quantity}</span>
                      </p>
                    </div>
                    <button
                      onClick={() => onUseItem(potion.id)}
                      className="px-3 py-1 bg-indigo-900/30 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-700/60 hover:border-indigo-500 rounded-lg text-[10px] font-bold tracking-wider uppercase cursor-pointer transition-colors"
                    >
                      Gunakan
                    </button>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-6 bg-slate-900/25 border border-slate-850 rounded-xl text-xs text-slate-400 font-sans">
                  Persediaan ramuan penyembuh bertarung kosong. Belilah ramuan merah atau biru terlebih dahulu di Desa Pangkal.
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COMP: LIVE BATTLE LOG JOURNAL SCOPE */}
        <div id="combat-history-scroll" className="lg:col-span-12">
          <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 flex flex-col h-[150px]">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-wider mb-2 border-b border-slate-900 pb-1.5 block">
              Risalah Log Pertarungan
            </span>
            <div className="flex-1 overflow-y-auto space-y-1.5 text-xs text-slate-300 font-mono pr-2">
              {combatHistory
                .slice()
                .reverse()
                .map((log, index) => {
                  let logColor = "text-slate-400";
                  if (log.includes("kamu menyerang") || log.includes("menyerang dengan")) logColor = "text-indigo-400";
                  if (log.includes("menyerang kamu") || log.includes("terluka")) logColor = "text-red-400";
                  if (log.includes("berhasil menyembuhkan") || log.includes("kesehatan")) logColor = "text-emerald-400";
                  if (log.includes("Kalah") || log.includes("mati") || log.includes("kembali")) logColor = "text-red-500 font-extrabold";
                  if (log.includes("Menang") || log.includes("menang") || log.includes("koin") || log.includes("Level naik")) logColor = "text-amber-400 font-bold";

                  return (
                    <div key={index} className={`flex items-start gap-1 p-1 rounded hover:bg-slate-900/40 text-[11px] ${logColor}`}>
                      <span className="text-slate-600 shrink-0">⚔️</span>
                      <p>{log}</p>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Sub components for icons
function UserCheckIcon({ classType }: { classType: string }) {
  switch (classType) {
    case "Ksatria":
      return <Sword className="h-6 w-6 text-amber-500" />;
    case "Penyihir":
      return <Sparkles className="h-6 w-6 text-sky-400" />;
    case "Pencuri":
      return <Zap className="h-6 w-6 text-emerald-400" />;
    default:
      return <Sword className="h-6 w-6 text-indigo-500" />;
  }
}

function EnemyIcon({ type }: { type: string }) {
  switch (type) {
    case "slime":
      return <span className="text-3xl">slime🟢</span>;
    case "goblin":
      return <span className="text-3xl">goblin👹</span>;
    case "cobra":
      return <span className="text-3xl">cobra🐍</span>;
    case "bandit":
      return <span className="text-3xl">bandit👤</span>;
    case "golem":
      return <span className="text-3xl">golem🗿</span>;
    case "dragon":
      return <span className="text-3xl">dragon🐉</span>;
    default:
      return <span className="text-3xl">monster💀</span>;
  }
}
