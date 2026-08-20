import Phaser from 'phaser';
import type { Department, Npc } from '../data/types';
import { actionPressed, addStaticCollider, createMovement, ensureTextures, label, playerTexture, updateMovement, type MovementContext } from './sceneHelpers';
import { runtime } from './runtime';

interface NpcObject { npc:Npc; sprite:Phaser.Physics.Arcade.Sprite; department:Department; }
interface Interactable { x:number;y:number;title:string;message:string;roomCode?:string; }

export class InteriorScene extends Phaser.Scene {
  private movement!: MovementContext;
  private npcObjects:NpcObject[]=[];
  private interactables:Interactable[]=[];
  private npcGroup!: Phaser.Physics.Arcade.StaticGroup;
  private furniture!: Phaser.Physics.Arcade.StaticGroup;
  private onboardingTriggered=false;

  constructor(){ super('Interior'); }
  create(){
    ensureTextures(this); runtime.progress.lastScene='Interior'; runtime.persist();
    this.physics.world.setBounds(0,0,1760,1050); this.cameras.main.setBounds(0,0,1760,1050).setBackgroundColor('#ded6c8');
    this.furniture=this.physics.add.staticGroup(); this.npcGroup=this.physics.add.staticGroup(); this.drawInterior(); this.spawnNpcs(); this.spawnAmbient();
    const player=this.physics.add.sprite(800,910,playerTexture('idle-a')).setScale(1.55).setDepth(10).setCollideWorldBounds(true); player.body!.setSize(14,22).setOffset(5,9);
    this.physics.add.collider(player,this.furniture); this.physics.add.collider(player,this.npcGroup); this.movement=createMovement(this,player); this.cameras.main.startFollow(player,true,.08,.08);
    runtime.visitDepartment('info'); runtime.ui.showToast('Du bist im Rathaus. Die Innenräume sind spielerisch-fiktiv angeordnet.');
    this.time.delayedCall(700,()=>this.tryOnboarding());
  }

  private drawInterior(){
    const g=this.add.graphics(); g.fillStyle(0xd8d1c3).fillRect(0,0,1760,1050); g.fillStyle(0xb8a98e).fillRect(550,0,850,1050); g.fillStyle(0xc7b99e).fillRect(0,680,1760,220);
    for(const dep of runtime.data.departments){
      for(const r of dep.rooms){
        if(r.floor!==0) continue;
        const color = dep.slug==='buergerbuero'?0xdce7ef:dep.slug==='personal'?0xe8dfef:dep.slug==='organisation'?0xe9e3d4:dep.slug==='logistik'?0xe8dfd3:dep.slug==='sozialverwaltung'?0xe2eadb:0xe8e5dd;
        g.fillStyle(color).fillRect(r.x,r.y,r.width,r.height); g.lineStyle(5,0x675e55).strokeRect(r.x,r.y,r.width,r.height);
        this.add.text(r.x+12,r.y+10,r.name,{fontFamily:'Arial',fontSize:'15px',fontStyle:'bold',color:'#39332f'}).setDepth(2);
      }
    }
    // Außenwände
    addStaticCollider(this,this.furniture,880,12,1740,24); addStaticCollider(this,this.furniture,880,1038,1740,24); addStaticCollider(this,this.furniture,12,525,24,1026); addStaticCollider(this,this.furniture,1748,525,24,1026);
    // Möbel: Schreibtische und Besprechungstisch
    const desk=(x:number,y:number,w=120)=>{ g.fillStyle(0x7b6047).fillRect(x-w/2,y-24,w,48); addStaticCollider(this,this.furniture,x,y,w,48); g.fillStyle(0x303942).fillRect(x-18,y-44,36,20); };
    desk(320,245); desk(320,560); desk(745,245); desk(1160,245); desk(1160,560);
    g.fillStyle(0x81684e).fillRect(680,535,260,70); addStaticCollider(this,this.furniture,810,570,260,70);
    // Infotheke mit Öffnung zur Spielfigur
    g.fillStyle(0x6e513c).fillRect(690,800,200,45); addStaticCollider(this,this.furniture,790,822,200,45);
    // Wartebereich
    for(let i=0;i<4;i++){ g.fillStyle(0x59676d).fillRect(1010+i*55,830,38,38); }
    // Pflanzen
    [[570,450],[985,445],[1420,450],[570,940]].forEach(([x,y])=>{g.fillStyle(0x6b4b32).fillRect(x-10,y,20,20);g.fillStyle(0x4c7a51).fillCircle(x,y-10,18);});
    // Interaktive Objekte; Texte können über die Backend-Konfiguration geändert werden.
    const texts=runtime.data.config.ambientTexts || {};
    this.object(g,1500,280,'Kaffeemaschine',texts.coffee || 'Lebenselixier der Verwaltung. Zumindest vor 9 Uhr.','EG-KAFFEE',0x3f4243);
    this.object(g,900,300,'Drucker',texts.printer || 'Der Drucker ist betriebsbereit. Das allein ist schon ein Erfolg.',undefined,0x64696a);
    this.object(g,930,755,'Schwarzes Brett',texts.board || 'Zwischen Fortbildungshinweisen und Raumänderungen hängt ein Zettel: „Kuchen in der Teeküche.“',undefined,0x8c6b42);
    this.object(g,910,585,'Besprechungsraum',texts.meeting || 'Hier entstehen Entscheidungen. Und manchmal weitere Besprechungen.','EG-BESP',0x8f7455);
    label(this,800,1000,'Ausgang',15);
  }

  private object(g:Phaser.GameObjects.Graphics,x:number,y:number,title:string,message:string,roomCode:string|undefined,color:number){
    g.fillStyle(color).fillRect(x-22,y-22,44,44); this.add.text(x,y+31,title,{fontFamily:'Arial',fontSize:'12px',color:'#3b3531'}).setOrigin(.5); this.interactables.push({x,y,title,message,roomCode});
  }

  private spawnAmbient(){
    const monitor=this.add.rectangle(320,205,30,14,0x87c2c7).setDepth(4); this.tweens.add({targets:monitor,alpha:.45,duration:900,yoyo:true,repeat:-1});
    const printerLight=this.add.circle(900,286,4,0x78b674).setDepth(4); this.tweens.add({targets:printerLight,alpha:.25,duration:1200,yoyo:true,repeat:-1});
    const walker=this.add.sprite(600,930,'npc-gray').setScale(1.35).setDepth(7).setAlpha(.85); this.tweens.add({targets:walker,x:1320,duration:10500,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  }

  private spawnNpcs(){
    for(const dep of runtime.data.departments){
      for(const npc of dep.npcs){
        const npcRoom=dep.rooms.find(r=>r.id===npc.roomId); if(npcRoom&&npcRoom.floor!==0) continue;
        const key=this.textures.exists(`npc-${npc.sprite}`)?`npc-${npc.sprite}`:'npc-default'; const sprite=this.physics.add.staticSprite(npc.x,npc.y,key).setScale(1.5).setDepth(8);
        sprite.body!.setSize(18,25).setOffset(3,7); this.npcGroup.add(sprite); this.npcObjects.push({npc,sprite,department:dep});
        this.add.text(npc.x,npc.y-35,npc.displayName,{fontFamily:'Arial',fontSize:'12px',color:'#302d2a',backgroundColor:'#f6f1e8dd',padding:{x:4,y:2}}).setOrigin(.5).setDepth(9);
        this.tweens.add({targets:sprite,y:npc.y-2,duration:900+Math.random()*500,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
      }
    }
  }

  private nearestNpc(max=78){ const p=this.movement.player; let best:NpcObject|undefined,dist=max; for(const n of this.npcObjects){const d=Phaser.Math.Distance.Between(p.x,p.y,n.sprite.x,n.sprite.y); if(d<dist){dist=d;best=n;}} return best; }
  private nearestObject(max=70){ const p=this.movement.player; let best:Interactable|undefined,dist=max; for(const o of this.interactables){const d=Phaser.Math.Distance.Between(p.x,p.y,o.x,o.y);if(d<dist){dist=d;best=o;}}return best; }

  private tryOnboarding(){
    if(this.onboardingTriggered || runtime.progress.completedDialogs.includes('welcome')) return; const lena=this.npcObjects.find(n=>n.npc.key==='info-lena'); if(!lena)return;
    if(Phaser.Math.Distance.Between(this.movement.player.x,this.movement.player.y,lena.sprite.x,lena.sprite.y)<150){ this.onboardingTriggered=true; this.talk(lena); }
  }

  private talk(target:NpcObject){
    runtime.visitDepartment(target.department.slug);
    runtime.ui.showDialog(target.npc,(dialogKey)=>runtime.completeDialog(target.npc,dialogKey),()=>this.startSituation(target.department));
  }
  private startSituation(dep:Department){
    const s=runtime.nextSituation(dep); if(!s){runtime.ui.showMessage(dep.name,'Für diesen Bereich sind alle aktuell vorhandenen Praxissituationen abgeschlossen.');return;}
    runtime.ui.showSituation(s,(choice)=>runtime.solveSituation(s,choice.rating));
  }

  private updateRoomVisits(){ const p=this.movement.player; for(const dep of runtime.data.departments){ for(const r of dep.rooms){ if(r.floor!==0) continue; if(p.x>=r.x&&p.x<=r.x+r.width&&p.y>=r.y&&p.y<=r.y+r.height){runtime.visitRoom(r.code); runtime.visitDepartment(dep.slug); return;} } } }

  update(){
    updateMovement(this,this.movement); this.updateRoomVisits(); this.tryOnboarding(); const npc=this.nearestNpc(),obj=this.nearestObject();
    const exitNear=Phaser.Math.Distance.Between(this.movement.player.x,this.movement.player.y,800,1015)<72;
    if(npc) runtime.ui.setPrompt(`E / Leertaste: ${npc.npc.displayName} ansprechen`); else if(obj) runtime.ui.setPrompt(`E / Leertaste: ${obj.title} ansehen`); else if(exitNear) runtime.ui.setPrompt('E / Leertaste: Rathaus verlassen'); else runtime.ui.setPrompt(undefined);
    if(actionPressed(this.movement) && !runtime.ui.inputLocked){ if(npc)this.talk(npc); else if(obj){if(obj.roomCode)runtime.visitRoom(obj.roomCode);runtime.ui.showMessage(obj.title,obj.message);} else if(exitNear){runtime.progress.lastScene='Exterior';runtime.persist();this.scene.start('Exterior');} }
  }
}
