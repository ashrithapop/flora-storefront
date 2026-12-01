import { Icon } from '@flora/ui';
import type { RefObject } from 'react';
import { Sidebar } from './Sidebar';

interface MobileSidebarProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onClose: () => void;
}

export function MobileSidebar({ dialogRef, onClose }: MobileSidebarProps) {
  return (
    <dialog
      ref={dialogRef}
      aria-label="Menu"
      onClick={(event) => {
        // The panel fills the dialog, so a click on the dialog itself is on the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
      className="shell:m-0 shell:h-dvh shell:max-h-none shell:w-80 shell:max-w-[85vw] shell:bg-cream shell:text-ink shell:backdrop:bg-leaf-900/50"
    >
      <div className="shell:min-h-full shell:p-4">
        <div className="shell:mb-4 shell:flex shell:items-center shell:justify-between">
          <span className="shell:pl-4 shell:font-display shell:text-xl shell:text-leaf-900">
            Menu
          </span>
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="shell:grid shell:size-11 shell:place-items-center shell:rounded-full shell:hover:bg-leaf-100"
          >
            <Icon name="close" />
          </button>
        </div>
        <Sidebar onNavigate={onClose} />
      </div>
    </dialog>
  );
}
