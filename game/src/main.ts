import './styles/main.css';
import { loadBootstrap } from './data/api';
import { clearProgress, loadProgress, newProgress, saveProgress, type GameProgress } from './lib/progress';
import { UIController } from './ui/UIController';
import { runtime } from './game/runtime';
import { startPhaser } from './game/GameApp';

const app=document.querySelector<HTMLElement>('#app')!;
let gameStarted=false;

function fixedButton(text:string, className='primary'){const b=document.createElement('button');b.type='button';b.className=className;b.textContent=text;return b;}

async function boot(){
  app.innerHTML='<main class="boot-screen"><div class="brand-mark" aria-hidden="true">RH</div><h1>Rathaus Herten</h1><p>Die Rathauswelt wird geladen …</p><div class="loader"></div></main>';
  try{
    const data=await loadBootstrap(); document.title=data.config.gameTitle || 'Rathaus Herten – Dein erster Tag';
    const existing=loadProgress();
    const screen=document.createElement('main');screen.className='start-screen';
    const panel=document.createElement('section');panel.className='start-card';
    const kicker=document.createElement('div');kicker.className='kicker';kicker.textContent='Browsergame · Stadtverwaltung entdecken';
    const h=document.createElement('h1');h.textContent=data.config.gameTitle || 'Rathaus Herten – Dein erster Tag';
    const p=document.createElement('p');p.textContent='Erkunde eine frei begehbare Pixelart-Rathauswelt, sprich mit fiktiven Mitarbeitenden und löse kurze Praxissituationen aus unterschiedlichen Verwaltungsbereichen.';
    const note=document.createElement('p');note.className='disclaimer';note.textContent=data.config.interiorDisclaimer || 'Die Innenräume sind spielerisch gestaltet und kein realer Grundriss.';
    let selectedAvatar:'blue'|'green'|'burgundy'='blue';
    const avatarBox=document.createElement('div');avatarBox.className='avatar-select';
    const avatarLabel=document.createElement('strong');avatarLabel.textContent='Avatar wählen';avatarBox.append(avatarLabel);
    const avatarButtons=document.createElement('div');avatarButtons.className='avatar-buttons';
    ([['blue','Blau'],['green','Grün'],['burgundy','Bordeaux']] as const).forEach(([key,label])=>{const b=fixedButton(label,key==='blue'?'avatar-button active':'avatar-button');b.dataset.avatar=key;b.addEventListener('click',()=>{selectedAvatar=key;avatarButtons.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));});avatarButtons.append(b)});avatarBox.append(avatarButtons);
    const actions=document.createElement('div');actions.className='start-actions';
    if(existing){const cont=fixedButton('Spiel fortsetzen');cont.addEventListener('click',()=>start(data,existing));actions.append(cont);}
    const fresh=fixedButton(existing?'Neues Spiel':'Ersten Tag starten',existing?'secondary':'primary');fresh.addEventListener('click',()=>{if(existing&&!confirm('Neues Spiel starten? Der lokale Spielstand wird ersetzt.'))return;clearProgress();const p=newProgress(selectedAvatar);saveProgress(p);start(data,p);});actions.append(fresh);
    if(existing){const reset=fixedButton('Spielstand zurücksetzen','text-button');reset.addEventListener('click',()=>{if(confirm('Lokalen Spielstand wirklich löschen?')){clearProgress();boot();}});actions.append(reset);}
    const meta=document.createElement('div');meta.className='start-meta';meta.textContent=`${data.departments.length} Bereiche · ${data.departments.reduce((n,d)=>n+d.situations.length,0)} Praxissituationen · kein Benutzerkonto erforderlich`;
    const admin=document.createElement('a');admin.href='/admin/';admin.className='admin-link';admin.textContent='Administration';
    panel.append(kicker,h,p,note,avatarBox,actions,meta,admin);screen.append(panel);app.replaceChildren(screen);
  }catch(error){
    const screen=document.createElement('main');screen.className='boot-screen error';const h=document.createElement('h1');h.textContent='Rathaus gerade nicht erreichbar';const p=document.createElement('p');p.textContent='Die Spielinhalte konnten nicht vom Server geladen werden. Bitte prüfe, ob Backend und Datenbank laufen.';const details=document.createElement('code');details.textContent=error instanceof Error?error.message:'Unbekannter Fehler';const retry=fixedButton('Erneut versuchen');retry.addEventListener('click',boot);screen.append(h,p,details,retry);app.replaceChildren(screen);
  }
}

function start(data:Awaited<ReturnType<typeof loadBootstrap>>,progress:GameProgress){
  if(gameStarted)return;gameStarted=true;
  app.innerHTML='<div id="game-shell"><div id="game-canvas" aria-label="Spielwelt Rathaus Herten"></div><div id="game-ui"></div></div>';
  const ui=new UIController(document.querySelector<HTMLElement>('#game-ui')!,data,progress);runtime.init(data,progress,ui);startPhaser('game-canvas');
  window.addEventListener('beforeunload',()=>saveProgress(progress));
}

boot();
