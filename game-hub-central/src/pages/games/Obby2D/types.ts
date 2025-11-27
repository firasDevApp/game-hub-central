export interface Position {
  x: number;
  y: number;
}

export interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'platform' | 'lava' | 'goal' | 'saw' | 'alternating' | 'moving';
  startX?: number;
  dx?: number;
  moveDist?: number;
  speed?: number;
  isAlternating?: boolean;
  timer?: number;
  active?: boolean;
  interval?: number;
}

export interface Level {
  startPos: Position;
  platforms: Platform[];
}

export interface Player {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  grounded: boolean;
  startX: number;
  startY: number;
}

export interface Skin {
  id: string;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, keys: Record<string, boolean>) => void;
}

export type FadeState = "none" | "out" | "in";