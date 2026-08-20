import Phaser from 'phaser';
import { actionPressed, addStaticCollider, createMovement, ensureTextures, label, playerTexture, updateMovement, type MovementContext } from './sceneHelpers';
import { runtime } from './runtime';

export class ExteriorScene extends Phaser.Scene {
  private movement!: MovementContext;
  private door = new Phaser.Math.Vector2(800, 560);
  private walls!: Phaser.Physics.Arcade.StaticGroup;

  constructor(){ super('Exterior'); }

  create() {
    ensureTextures(this); runtime.progress.lastScene='Exterior'; runtime.persist();
    this.physics.world.setBounds(0,0,1600,900); this.cameras.main.setBounds(0,0,1600,900).setBackgroundColor('#b7c8c2');
    this.drawExterior();
    this.walls=this.physics.add.staticGroup(); addStaticCollider(this,this.walls,800,320,1100,430);
    const player=this.physics.add.sprite(800,780,playerTexture('idle-a')).setScale(1.55).setCollideWorldBounds(true).setDepth(10);
    player.body!.setSize(14,22).setOffset(5,9); this.physics.add.collider(player,this.walls); this.cameras.main.startFollow(player,true,.08,.08);
    this.movement=createMovement(this,player); runtime.ui.showToast('Gehe zum Haupteingang und betrete das Rathaus.');
  }

  private drawExterior(){
    const g=this.add.graphics();
    g.fillStyle(0x727879).fillRect(0,790,1600,110); g.fillStyle(0xd8d0c5).fillRect(0,590,1600,200); g.fillStyle(0xaeb9a7).fillRect(0,0,1600,590);
    g.fillStyle(0x69392f).fillRect(250,105,1100,430); g.fillStyle(0x4f2b25).fillRect(230,95,1140,24);
    for(let row=0;row<4;row++) for(let col=0;col<15;col++){ const x=285+col*68,y=155+row*82; g.fillStyle(0xd6ded9).fillRect(x,y,38,48); g.fillStyle(0x5e7377).fillRect(x+4,y+4,30,40); g.lineStyle(2,0xd6ded9).lineBetween(x+19,y+4,x+19,y+44); }
    g.fillStyle(0xcbd7d2).fillRect(710,105,180,430); g.fillStyle(0x49636a).fillRect(725,120,150,390); for(let y=150;y<500;y+=70){g.lineStyle(4,0xd8e1dd).lineBetween(725,y,875,y);}
    g.fillStyle(0x342c29).fillRect(765,485,70,50); g.fillStyle(0x9bb1b1).fillRect(773,493,54,42);
    g.lineStyle(6,0xe6e2d5).strokeCircle(1260,160,28); g.lineStyle(3,0xe6e2d5).lineBetween(1260,160,1260,143); g.lineBetween(1260,160,1274,166);
    for(let x=250;x<1350;x+=32){g.fillStyle(0x764238,0.45).fillRect(x,105,2,430);}
    this.add.text(1205,500,'RATHAUS',{fontFamily:'Arial',fontSize:'20px',color:'#e7e0d3'}).setDepth(2);
    this.add.text(800,58,'Rathaus Herten',{fontFamily:'Arial',fontSize:'30px',fontStyle:'bold',color:'#2d2927'}).setOrigin(.5);
    this.add.text(800,88,'Pixelart-Interpretation · Außenmerkmale frei nach dem realen Rathaus',{fontFamily:'Arial',fontSize:'14px',color:'#4d4946'}).setOrigin(.5);
    label(this,800,570,'Haupteingang',15);
    for(let x=350;x<=1250;x+=150){ g.fillStyle(0x555b58).fillRect(x,570,10,38); }
  }

  update(){
    updateMovement(this,this.movement);
    const p=this.movement.player; const dist=Phaser.Math.Distance.Between(p.x,p.y,this.door.x,this.door.y);
    runtime.ui.setPrompt(dist<120?'E / Leertaste: Rathaus betreten':undefined);
    if(dist<120 && actionPressed(this.movement)) { runtime.progress.lastScene='Interior'; runtime.persist(); this.scene.start('Interior'); }
  }
}
