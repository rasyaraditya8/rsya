/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { PlayerStats, Item } from "../types";
import { Heart, Zap, Coins, User, Shield, Sword, Award } from "lucide-react";

interface HeaderProps {
  stats: PlayerStats;
  equippedWeapon: Item | null;
  equippedArmor: Item | null;
  totalAtk: number;
  totalDef: number;
}

export default function Header({
  stats,
  equippedWeapon,
  equippedArmor,
  totalAtk,
  totalDef,
}: HeaderProps) {
  const expPercent = Math.min(100, Math.floor((stats.exp / stats.nextLevelExp) * 100));

  // Determine class themes & avatars
  const theme =
    stats.classType === "Ksatria"
      ? { color: "from-amber-600 to-red-600", bg: "bg-amber-950/40 text-amber-400", label: "Ksatria Baja" }
      : stats.classType === "Penyihir"
        ? { color: "from-blue-600 to-indigo-600", bg: "bg-blue-950/40 text-blue-400", label: "Penyihir Mystik" }
        : { color: "from-teal-600 to-emerald-600", bg: "bg-emerald-950/40 text-emerald-400", label: "Pencuri Bayangan" };

  return (
    <div id="game-header" className="w-full bg-slate-900 border-b border-slate-800 p-4 md:p-6 shadow-md rounded-2xl mb-6">
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Profile Avatar / Persona */}
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl bg-gradient-to-tr ${theme.color} text-white shadow-lg shadow-black/20 shrink-0`}>
            <User className="h-8 w-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold font-sans tracking-tight text-white">{theme.label}</h2>
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-800 text-slate-300 font-mono">
                LV {stats.level}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-sans font-medium">
              Wira Nusantara Berbakat • {stats.classType}
            </p>
          </div>
        </div>

        {/* Resources Metrics (HP, MP, Gold) */}
        <div className="grid grid-cols-3 gap-2 md:gap-4 flex-1 max-w-xl">
          {/* HP Bar */}
          <div className="bg-slate-950/60 p-2 md:p-3 rounded-xl border border-slate-800/80">
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
              <span className="text-red-400 flex items-center gap-1">
                <Heart className="h-3 w-3 fill-red-400 text-red-400" /> HP
              </span>
              <span className="text-slate-100 font-mono">{stats.hp}/{stats.maxHp}</span>
            </div>
            <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden">
              <div
                className="bg-red-500 h-full transition-all duration-300 rounded-full"
                style={{ width: `${Math.max(0, Math.min(100, (stats.hp / stats.maxHp) * 100))}%` }}
              ></div>
            </div>
          </div>

          {/* MP Bar */}
          <div className="bg-slate-950/60 p-2 md:p-3 rounded-xl border border-slate-800/80">
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
              <span className="text-blue-400 flex items-center gap-1">
                <Zap className="h-3 w-3 fill-blue-400 text-blue-400" /> MP
              </span>
              <span className="text-slate-100 font-mono">{stats.mp}/{stats.maxMp}</span>
            </div>
            <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden">
              <div
                className="bg-blue-500 h-full transition-all duration-300 rounded-full"
                style={{ width: `${Math.max(0, Math.min(100, (stats.mp / stats.maxMp) * 100))}%` }}
              ></div>
            </div>
          </div>

          {/* Gold Display */}
          <div className="bg-slate-950/60 p-2 md:p-3 rounded-xl border border-slate-800/80 flex flex-col justify-center">
            <span className="text-amber-400 flex items-center gap-1 text-xs font-semibold mb-1">
              <Coins className="h-3.5 w-3.5 fill-amber-400/20 text-amber-400 animate-pulse" /> Emas
            </span>
            <div className="text-slate-100 font-bold font-mono text-sm md:text-base leading-none">
              {stats.gold} <span className="text-xs text-amber-500 font-sans font-normal ml-0.5">koin</span>
            </div>
          </div>
        </div>

        {/* Combat Stats Overview */}
        <div className="flex items-center gap-3 bg-slate-950/40 p-2 rounded-xl border border-slate-800 shrink-0">
          <div className="text-center px-3 border-r border-slate-800 text-slate-300">
            <div className="text-[10px] text-slate-400/80 flex items-center gap-0.5 font-bold uppercase">
              <Sword className="h-2.5 w-2.5 text-slate-400" /> Atk
            </div>
            <div className="text-sm font-bold font-mono text-white mt-0.5">{totalAtk}</div>
          </div>
          <div className="text-center px-3 text-slate-300">
            <div className="text-[10px] text-slate-400/80 flex items-center gap-0.5 font-bold uppercase">
              <Shield className="h-2.5 w-2.5 text-slate-400" /> Def
            </div>
            <div className="text-sm font-bold font-mono text-white mt-0.5">{totalDef}</div>
          </div>
        </div>
      </div>

      {/* EXP Progress Line */}
      <div className="mt-4 pt-4 border-t border-slate-800/55 flex flex-col md:flex-row md:items-center gap-2 md:gap-4 justify-between">
        <div className="flex-1">
          <div className="flex justify-between items-center text-[11px] text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <Award className="h-3 w-3 text-slate-400" /> Pengalaman (EXP)
            </span>
            <span className="font-mono">{stats.exp}/{stats.nextLevelExp} EXP ({expPercent}%)</span>
          </div>
          <div className="w-full bg-slate-950/80 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-indigo-500 h-full transition-all duration-500 rounded-full"
              style={{ width: `${expPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Allocate stats reminder */}
        {stats.statPoints > 0 && (
          <div className="animate-bounce shrink-0 px-3 py-1 bg-amber-500/10 text-amber-400 rounded-lg text-xs font-semibold border border-amber-500/20 text-center md:text-left">
            ⚡ {stats.statPoints} Poin Atribut Tersedia! (Cek Inventaris)
          </div>
        )}
      </div>
    </div>
  );
}
