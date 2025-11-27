export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface ReflectorProps {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  speed: number;
  direction: number;
}

export interface CurrentProps {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  speed: number;
  direction: number;
  continuous?: boolean;
  gap?: number;
  collisionColor?: string;
  active?: boolean;
  gapCount?: number;
  collisionCount?: number;
  collisionGap?: number;
}

export interface BirdProps {
  x: number;
  y: number;
  width: number;
  height: number;
  direction: number;
  speed: number;
  borderP?: number[];
  dying?: boolean;
  died?: boolean;
  goingUpCount?: number;
  g?: number;
  bodyColor?: string;
}

export interface WireProps {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  reflectors: ReflectorProps[];
  currents: CurrentProps[];
  birds: BirdProps[];
}

export interface PlayerProps {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  direction: number;
  colorBody: string;
  colorShooter: string;
  pixelSize?: number;
}

export interface StoneProps {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  direction: number;
  color: string;
}

export interface LevelProps {
  player: PlayerProps;
  wires: WireProps[];
  stone: StoneProps;
  stoneCount: number;
  gameout: boolean;
  timerCount: number;
}

export interface ButtonProps {
  id: string;
  x: number;
  y: number;
  text: string;
  font: FontProps;
  fg: string;
  bg: string;
  textWidthPixels: number;
  screenPos: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface FontProps {
  font: string;
  size: number;
}