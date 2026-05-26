/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Quest } from "../types";
import { BookOpen, Trophy, CheckSquare, Scroll, Compass, Award, Coins } from "lucide-react";

interface QuestJournalProps {
  quests: Quest[];
  onAcceptQuest: (questId: string) => void;
  onClaimReward: (questId: string) => void;
}

export default function QuestJournal({ quests, onAcceptQuest, onClaimReward }: QuestJournalProps) {
  const activeQuests = quests.filter((q) => q.status === "active");
  const availableQuests = quests.filter((q) => q.status === "available");
  const completedClaimable = quests.filter((q) => q.status === "completed");
  const claimedQuests = quests.filter((q) => q.status === "claimed");

  return (
    <div id="quest-journal-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full mb-6">
      
      {/* 1. ACTIVE & CLAIMABLE QUESTS (Left - 8 columns) */}
      <div className="lg:col-span-8 bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-extrabold font-mono text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <Scroll className="h-4 w-4 text-indigo-400" /> Jurnal Misi Aktif
          </h3>

          <div className="space-y-4">
            {/* 1a. Completed rewards to claim first (Glows!) */}
            {completedClaimable.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] text-emerald-450 font-bold uppercase font-mono tracking-widest mb-2 flex items-center gap-1">
                  🎉 Misi Selesai: Siap Diklaim
                </p>
                {completedClaimable.map((quest) => (
                  <div
                    key={quest.id}
                    className="p-4 bg-emerald-510/10 border-2 border-emerald-580 hover:border-emerald-500 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 transition-all"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-emerald-400 font-sans flex items-center gap-1">
                        🏆 {quest.title}
                      </h4>
                      <p className="text-[11px] text-slate-300 mt-1 max-w-md">
                        {quest.description}
                      </p>
                      <div className="flex gap-4 mt-2 font-mono text-[10px]">
                        <span className="text-amber-400 flex items-center gap-0.5 font-bold">
                          💰 +{quest.rewardGold} Gold
                        </span>
                        <span className="text-indigo-400 flex items-center gap-0.5 font-bold">
                          ✨ +{quest.rewardExp} EXP
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onClaimReward(quest.id)}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-550 border border-emerald-500 rounded-xl text-xs font-bold text-white uppercase tracking-wider shadow-md shadow-emerald-950/20 active:scale-95 transition-all cursor-pointer grow-0 flex items-center justify-center"
                    >
                      Klaim Reward
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 1b. Active in-progress quests */}
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase font-mono tracking-widest mb-2">Misi Sedang Berjalan ({activeQuests.length})</p>
              
              {activeQuests.length > 0 ? (
                <div className="space-y-3">
                  {activeQuests.map((quest) => {
                    const percent = Math.floor(Math.min(100, (quest.currentCount / quest.targetCount) * 100));
                    return (
                      <div
                        key={quest.id}
                        className="p-3.5 bg-slate-950/40 border border-slate-850 rounded-xl space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-bold text-slate-200">{quest.title}</h4>
                            <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">{quest.description}</p>
                          </div>
                          
                          {/* Progress number indicator */}
                          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-800 text-indigo-400 font-bold font-mono shrink-0">
                            {quest.currentCount} / {quest.targetCount}
                          </span>
                        </div>

                        {/* Progress percentage slider bar */}
                        <div className="space-y-1">
                          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-indigo-500 border border-indigo-455 h-full transition-all duration-300 rounded-full"
                              style={{ width: `${percent}%` }}
                            ></div>
                          </div>
                          <p className="text-[9px] text-slate-500 font-mono text-right">{percent}% Rampung</p>
                        </div>

                        {/* Rewards listing */}
                        <div className="flex gap-4 text-[10px] font-mono border-t border-slate-900 pt-2 text-slate-500">
                          <span>Estimasi Hadiah:</span>
                          <span className="text-amber-500 font-medium">💰 {quest.rewardGold} Gold</span>
                          <span className="text-indigo-400 font-medium">✨ {quest.rewardExp} EXP</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-6 bg-slate-950/20 border border-dashed border-slate-800 text-center rounded-xl font-sans text-xs text-slate-405">
                  Belum ada misi aktif yang berjalan. Silakan tinjau Papan Misi di sebelah kanan untuk menyepakati kontrak perlindungan warga desa.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Claimed Quests History footer counter */}
        {claimedQuests.length > 0 && (
          <div className="mt-6 pt-4 border-t border-slate-800/80 mb-2">
            <p className="text-[10px] text-slate-500 font-bold uppercase font-mono tracking-widest mb-2">Misi terselesaikan ({claimedQuests.length})</p>
            <div className="flex flex-wrap gap-2">
              {claimedQuests.map((q) => (
                <span key={q.id} className="text-[10px] px-2 py-1 bg-slate-950/60 border border-slate-850 rounded text-slate-400 flex items-center gap-1">
                  <span className="text-emerald-500 font-bold">✓</span> {q.title}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. BOARD BOARD MISSION (Right - 4 columns) */}
      <div id="quest-board-column" className="lg:col-span-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <h4 className="text-xs font-extrabold font-mono text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1">
            <Trophy className="h-4 w-4 text-amber-500" /> Papan Misi Desa
          </h4>

          {availableQuests.length > 0 ? (
            <div className="space-y-4">
              <p className="text-[11px] text-slate-400 leading-normal">
                Penduduk dan saudagar desa terus menaruh permintaan bantuan pada papan misi desa. Ambil sebanyak-banyaknya untuk menaikkan reputasi wiramu!
              </p>

              <div className="space-y-3">
                {availableQuests.map((quest) => (
                  <div
                    key={quest.id}
                    className="p-3 bg-slate-950 border border-slate-850 hover:border-indigo-505/25 rounded-xl space-y-2 transition-all"
                  >
                    <div>
                      <h5 className="text-[11px] font-bold text-slate-205">{quest.title}</h5>
                      <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">{quest.description}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-900 pt-2 gap-2">
                      <div className="flex gap-2 text-[10px] font-mono shrink-0">
                        <span className="text-amber-500 font-medium">{quest.rewardGold}G</span>
                        <span className="text-indigo-400 font-medium">{quest.rewardExp}XP</span>
                      </div>
                      <button
                        onClick={() => onAcceptQuest(quest.id)}
                        className="px-3 py-1 bg-indigo-600/15 hover:bg-indigo-600/100 border border-indigo-700/60 hover:border-indigo-500 text-indigo-400 hover:text-white rounded-lg text-[10px] font-extrabold uppercase tracking-wide cursor-pointer transition-all"
                      >
                        Terima Misi
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[220px] rounded-xl border border-dashed border-slate-800 flex flex-col items-center justify-center text-center p-4">
              <BookOpen className="h-8 w-8 text-slate-700 mb-2 animate-bounce" />
              <p className="text-xs text-slate-450 font-sans">
                Hub kemitraan kosong. Seluruh tawaran misi perlindungan yang tersedia saat ini telah diambil ke dalam jurnalku!
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800/50">
          <div className="bg-slate-950/60 p-3 rounded-lg flex items-center gap-2 border border-slate-900 text-[10px] text-slate-400">
            <Compass className="h-4 w-4 text-emerald-450" />
            <span>Kalahkan monster di area eksplorasi yang sesuai untuk memenuhi progres hitungan misi secara otomatis.</span>
          </div>
        </div>
      </div>

    </div>
  );
}
