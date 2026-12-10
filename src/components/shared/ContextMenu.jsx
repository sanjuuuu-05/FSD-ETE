import React from 'react';

export default function ContextMenu({ menuState, onClose }) {
  if (!menuState || !menuState.items?.length) return null;

  return (
    <div
      style={{ top: menuState.y, left: menuState.x }}
      onClick={(e) => e.stopPropagation()}
      className="fixed z-50 min-w-[200px] rounded-xl border border-white/10 bg-[#282828] p-1.5 shadow-2xl backdrop-blur-xl"
    >
      {menuState.header && (
        <div className="truncate border-b border-white/10 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
          {menuState.header}
        </div>
      )}
      {menuState.items.map((item, idx) => {
        if (item.divider) {
          return <div key={`div-${idx}`} className="my-1 border-t border-white/10" />;
        }
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              item.onClick?.();
              onClose?.();
            }}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
              item.danger
                ? 'text-rose-400 hover:bg-rose-500/15'
                : 'text-zinc-200 hover:bg-white/10 hover:text-white'
            }`}
          >
            {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

