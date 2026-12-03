import type { CSSProperties } from 'react';

export const pixoraIconUrl = `${import.meta.env.BASE_URL}pixora-icon.png`;
export const pixoraBackgroundUrl = new URL(
  `${import.meta.env.BASE_URL}pixora-background.jpeg`,
  document.baseURI,
).href;

type PixoraBackgroundStyle = CSSProperties & {
  '--pixora-background-image': string;
};

export const pixoraBackgroundStyle: PixoraBackgroundStyle = {
  '--pixora-background-image': `url("${pixoraBackgroundUrl}")`,
};
