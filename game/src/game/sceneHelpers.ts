import Phaser from 'phaser';
import { touchState } from '../ui/touch';
import { runtime } from './runtime';

const npcColors: Record<string, number> = {
  teal: 0x2f8f83, orange: 0xd87932, blue: 0x3f6fa8, red: 0xa94b47, violet: 0x73579d,
  green: 0x4e8a5d, gold: 0xa47b2e, gray: 0x69727c, brown: 0x7f5c44, cyan: 0x3d8b9b, pink: 0xaa607e, lime: 0x78994a
};

export function playerTexture(frame: 'idle-a'|'idle-b'|'walk-a'|'walk-b') {
  return `player-${runtime.progress.avatar}-${frame}`;
}

export function ensureTextures(scene: Phaser.Scene) {
  const makePerson = (key: string, shirt: number, legOffset = 0, headOffset = 0) => {
    if (scene.textures.exists(key)) return;
    const g = scene.add.graphics();
    g.fillStyle(0xf0c6a8).fillRect(8, 1 + headOffset, 8, 8);
    g.fillStyle(0x3d302c).fillRect(7, headOffset, 10, 3);
    g.fillStyle(shirt).fillRect(5, 9, 14, 11);
    g.fillStyle(0x263344).fillRect(6 + legOffset, 20, 5, 10).fillRect(13 - legOffset, 20, 5, 10);
    g.fillStyle(0x20252d).fillRect(5 + legOffset, 29, 7, 3).fillRect(12 - legOffset, 29, 7, 3);
    g.generateTexture(key, 24, 32); g.destroy();
  };
  const avatars: Record<string, number> = { blue: 0x356a86, green: 0x557a5b, burgundy: 0x7b4b52 };
  Object.entries(avatars).forEach(([name,color]) => {
    makePerson(`player-${name}-idle-a`, color, 0, 0); makePerson(`player-${name}-idle-b`, color, 0, 1);
    makePerson(`player-${name}-walk-a`, color, 1, 0); makePerson(`player-${name}-walk-b`, color, -1, 0);
  });
  Object.entries(npcColors).forEach(([name,color]) => makePerson(`npc-${name}`, color));
  makePerson('npc-default', 0x66727c);
}

export interface MovementContext {
  player: Phaser.Physics.Arcade.Sprite;
  cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  wasd: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  actionKeys: Phaser.Input.Keyboard.Key[];
  lastActionDown: boolean;
  lastAnimAt: number;
  walkFrame: boolean;
  idleFrame: boolean;
}

export function createMovement(scene: Phaser.Scene, player: Phaser.Physics.Arcade.Sprite): MovementContext {
  const keyboard = scene.input.keyboard!;
  const wasd = keyboard.addKeys('W,A,S,D') as MovementContext['wasd'];
  return { player, cursors: keyboard.createCursorKeys(), wasd, actionKeys: [keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E), keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)], lastActionDown: false, lastAnimAt: 0, walkFrame: false, idleFrame: false };
}

export function updateMovement(scene: Phaser.Scene, ctx: MovementContext, speed = 190) {
  if (runtime.ui.inputLocked) { ctx.player.setVelocity(0); return false; }
  const left = ctx.cursors.left.isDown || ctx.wasd.A.isDown || touchState.left;
  const right = ctx.cursors.right.isDown || ctx.wasd.D.isDown || touchState.right;
  const up = ctx.cursors.up.isDown || ctx.wasd.W.isDown || touchState.up;
  const down = ctx.cursors.down.isDown || ctx.wasd.S.isDown || touchState.down;
  let x = (right ? 1 : 0) - (left ? 1 : 0), y = (down ? 1 : 0) - (up ? 1 : 0);
  if (x || y) { const len = Math.hypot(x,y); x/=len; y/=len; }
  ctx.player.setVelocity(x*speed, y*speed);
  if (x || y) {
    if (scene.time.now - ctx.lastAnimAt > 160) { ctx.walkFrame=!ctx.walkFrame; ctx.player.setTexture(playerTexture(ctx.walkFrame?'walk-a':'walk-b')); ctx.lastAnimAt=scene.time.now; }
  } else if (scene.time.now - ctx.lastAnimAt > 650) { ctx.idleFrame=!ctx.idleFrame; ctx.player.setTexture(playerTexture(ctx.idleFrame?'idle-b':'idle-a')); ctx.lastAnimAt=scene.time.now; }
  return !!(x || y);
}

export function actionPressed(ctx: MovementContext) {
  const down = ctx.actionKeys.some(k=>k.isDown) || touchState.action;
  const pressed = down && !ctx.lastActionDown;
  ctx.lastActionDown = down;
  return pressed;
}

export function addStaticCollider(scene: Phaser.Scene, group: Phaser.Physics.Arcade.StaticGroup, x:number,y:number,w:number,h:number) {
  const rect = scene.add.rectangle(x,y,w,h,0x000000,0);
  scene.physics.add.existing(rect,true); group.add(rect as unknown as Phaser.GameObjects.GameObject); return rect;
}

export function label(scene: Phaser.Scene, x:number,y:number,text:string,size=16) {
  return scene.add.text(x,y,text,{fontFamily:'Arial, sans-serif',fontSize:`${size}px`,color:'#2c2927',backgroundColor:'#f3eee4dd',padding:{x:6,y:3}}).setOrigin(.5).setDepth(4);
}
