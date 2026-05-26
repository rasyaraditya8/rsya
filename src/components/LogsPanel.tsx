/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { GameLog } from "../types";
import { Terminal, Eraser } from "lucide-react";

interface LogsPanelProps {
  logs: GameLog[];
  onClearLogs: () => void;
}

export default function LogsPanel({ logs, onClearLogs }: LogsPanelProps) {
  const getLogColor = (type: GameLog["type"]) => {
    switch (type) {
      case "combat_player":
        return "text-indigo-400";
      case "combat_enemy":
        return "text-rose-400";
      case "loot":
        return "text-amber-400 font-bold";
      case "quest":
        return "text-sky-300 font-medium";
      case "level_up":
        return "text-green-400 font-extrabold animate-pulse bg-green-950/20 px-1 rounded";
      case "danger":
        return "text-red-500 font-extrabold";
      case "system":
        return "text-slate-500 font-mono italic";
      default:
        return "text-slate-350";
    }
  };

  const getLogIcon = (type: GameLog["type"]) => {
    switch (type) {
      case "combat_player":
      case "combat_enemy":
        return "⚔️";
      case "loot":
        return "💰";
      case "quest":
        return "📜";
      case "level_up":
        return "👑";
      case "danger":
        return "⚠️";
      case "system":
        return "📡";
      default:
        return "🧭";
    }
  };

  return (
    <div id="logs-terminal" className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl shadow-lg mt-6">
      <div className="flex items-center justify-between border-b border-slate-900 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-slate-450" />
          <h4 className="text-xs font-extrabold font-mono text-slate-400 uppercase tracking-widest leading-none">
            Lembar Catatan Perjalanan Wira
          </h4>
        </div>
        <button
          onClick={onClearLogs}
          className="text-[10px] text-slate-500 hover:text-slate-300 font-mono flex items-center gap-1 transition-colors cursor-pointer"
          title="Bersihkan Log Pertualangan"
        >
          <Eraser className="h-3 w-3" /> Bersihkan Catat
        </button>
      </div>

      <div className="max-h-[160px] overflow-y-auto space-y-1.5 scrollbar-thin flex flex-col-reverse pr-2">
        {logs.length > 0 ? (
          logs
            .slice()
            .reverse()
            .map((log) => (
              <div
                key={log.id}
                className={`flex items-start gap-2.5 hover:bg-slate-900/40 p-1.5 rounded text-[11px] font-mono leading-relaxed transition-colors ${getLogColor(
                  log.type
                )}`}
              >
                <span className="text-slate-600 font-medium shrink-0">
                  [{log.time}]
                </span>
                <span className="shrink-0">{getLogIcon(log.type)}</span>
                <p className="flex-1 whitespace-pre-line">{log.text}</p>
              </div>
            ))
        ) : (
          <div className="text-center py-6 text-slate-600 font-mono text-xs italic">
            Belum ada jejak eksplorasi baru yang tercatat pada lembaran hari ini.
          </div>
        )}
      </div>
    </div>
  );
}
