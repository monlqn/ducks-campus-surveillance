// "Change the rules": the settings, one tap away instead of a permanent column. A side sheet (Radix Dialog) at 1024px
// and wider, a bottom sheet that follows the finger (vaul) below; both hold the same SettingsRail, so they cannot drift.
// Opening at a rule focuses that rule's row; closing gives focus back to whatever opened it.
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useMediaQuery } from '@/hooks/use-media-query';
import type { Config, Preset, VariableId } from '@/model/types';
import { SettingsRail } from './SettingsRail';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  openId: VariableId | null;
  onOpenIdChange: (id: VariableId | null) => void;
  /** Receives focus when the drawer closes. */
  returnFocus: HTMLElement | null;
  config: Config;
  onChange: (variableId: VariableId, optionId: string) => void;
  onPreset: (p: Preset) => void;
  /** Why the rules cannot change right now (an alert waits). */
  disabled?: string;
}

const TITLE = 'Change the rules';
const DESCRIPTION = 'Changes apply at once; the record marks what changed.';

export function RulesDrawer({ open, onOpenChange, openId, onOpenIdChange, returnFocus, config, onChange, onPreset, disabled }: Props) {
  const wide = useMediaQuery('(min-width: 1024px)');

  // Land on the rule that was asked for; otherwise the dialog's own first focus.
  const onOpenAutoFocus = (e: Event) => {
    if (!openId) return;
    const row = document.getElementById(`row-${openId}`);
    if (!row) return;
    e.preventDefault();
    row.focus();
    row.scrollIntoView?.({ block: 'nearest' });
  };
  const onCloseAutoFocus = (e: Event) => {
    if (!returnFocus) return;
    e.preventDefault();
    returnFocus.focus();
  };

  const body: ReactNode = <SettingsRail config={config} onChange={onChange} onPreset={onPreset} openId={openId} onOpenIdChange={onOpenIdChange} disabled={disabled} />;

  if (wide) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          showCloseButton={false}
          overlayClassName="bg-scene-edge/25! backdrop-blur-none!"
          onOpenAutoFocus={onOpenAutoFocus}
          onCloseAutoFocus={onCloseAutoFocus}
          className="w-[420px]! max-w-[calc(100vw-2rem)]! gap-0 border-white/10 bg-scene-deep text-white shadow-[-24px_0_48px_rgb(5_12_50/0.4)] data-open:duration-[240ms] data-open:ease-out data-closed:duration-200 motion-reduce:data-[side=right]:data-open:slide-in-from-right-0 motion-reduce:data-[side=right]:data-closed:slide-out-to-right-0"
        >
          <SheetHeader className="flex-row items-start justify-between gap-4 border-b border-white/10 px-6 pb-4 pt-5">
            <div>
              <SheetTitle className="text-[20px] font-medium tracking-[-0.01em] text-white">{TITLE}</SheetTitle>
              <SheetDescription className="mt-1 text-[13px] text-scene-muted">{DESCRIPTION}</SheetDescription>
            </div>
            <SheetClose className="grid size-9 shrink-0 place-items-center rounded-full text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-alarm">
              <X aria-hidden="true" className="size-4" />
              <span className="sr-only">Close</span>
            </SheetClose>
          </SheetHeader>
          <div className="min-h-0 flex-1 scroll-quiet overflow-y-auto overscroll-contain px-6 py-5">{body}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    // autoFocus: without it vaul cancels the dialog's own first focus, leaving focus on the hidden trigger.
    <Drawer open={open} onOpenChange={onOpenChange} direction="bottom" autoFocus>
      <DrawerContent
        onOpenAutoFocus={onOpenAutoFocus}
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-h-[85svh]! rounded-t-[var(--r-lg)]! border-white/10 bg-scene-deep text-white"
      >
        <DrawerHeader className="px-5 pb-3 pt-3 text-left!">
          <DrawerTitle className="text-[18px] font-medium text-white">{TITLE}</DrawerTitle>
          <DrawerDescription className="text-[13px] text-scene-muted">{DESCRIPTION}</DrawerDescription>
        </DrawerHeader>
        <div className="scroll-quiet min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{body}</div>
      </DrawerContent>
    </Drawer>
  );
}
