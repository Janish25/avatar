import { create } from 'zustand';
import {
  AvatarSelection,
  DEFAULT_SELECTION,
  AvatarType,
} from '../lib/assets';

interface AvatarStore extends AvatarSelection {
  setAvatar: (avatar: AvatarType) => void;
  focusTrigger: number;
  focusAvatar: () => void;
  loadSelection: (selection: AvatarSelection) => void;
  isSaving: boolean;
  setSaving: (saving: boolean) => void;
  adUserId: string | null;
  setAdUserId: (id: string) => void;
}

export const useAvatarStore = create<AvatarStore>((set) => ({
  ...DEFAULT_SELECTION,
  focusTrigger: 0,
  isSaving: false,
  adUserId: null,

  setAvatar: (avatar) => set({ avatar }),
  focusAvatar: () => set((state) => ({ focusTrigger: state.focusTrigger + 1 })),
  loadSelection: (selection) => set(selection),
  setSaving: (saving) => set({ isSaving: saving }),
  setAdUserId: (id) => set({ adUserId: id }),
}));
