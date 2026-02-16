export const AVATARS = {
  male1: {
    url: 'https://models.readyplayer.me/657af58f55e4a634b7e76bcd.glb',
    gender: 'male' as const,
    label: 'Male Avatar 1',
  },
  male2: {
    url: 'https://models.readyplayer.me/657af241fca81b5d4065f3b4.glb',
    gender: 'male' as const,
    label: 'Male Avatar 2',
  },
  male3: {
    url: 'https://models.readyplayer.me/654893d2e42e04abf89a6ca8.glb',
    gender: 'male' as const,
    label: 'Male Avatar 3',
  },
  female1: {
    url: 'https://models.readyplayer.me/65cc9743bf29062d67e44945.glb',
    gender: 'female' as const,
    label: 'Female Avatar 1',
  },
  female2: {
    url: 'https://models.readyplayer.me/64fedad7902030ca061e5164.glb',
    gender: 'female' as const,
    label: 'Female Avatar 2',
  },
};

export type AvatarType = keyof typeof AVATARS;

export interface AvatarSelection {
  avatar: AvatarType;
}

export const DEFAULT_SELECTION: AvatarSelection = {
  avatar: 'male1',
};
