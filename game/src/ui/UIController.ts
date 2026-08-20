import type { BootstrapData, Npc, Situation, SituationChoice } from '../data/types';
import { departmentProgress, type GameProgress } from '../lib/progress';
import { mountTouchControls } from './touch';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string) {
  const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node;
}

export class UIController {
  private root: HTMLElement;
  private modal: HTMLElement;
  private hudXp: HTMLElement;
  private hudProgress: HTMLElement;
  private prompt: HTMLElement;
  private toastArea: HTMLElement;
  private data: BootstrapData;
  private progress: GameProgress;
  inputLocked = false;

  constructor(root: HTMLElement, data: BootstrapData, progress: GameProgress) {
    this.root = root; this.data = data; this.progress = progress;
    root.innerHTML = `
      <div class="hud" aria-live="polite"><div><strong id="hud-level">Level 1</strong><span id="hud-xp">0 XP</span></div><div id="hud-progress">Rathaus 0 %</div><button id="menu-button" type="button">Fortschritt</button></div>
      <div id="interaction-prompt" class="interaction-prompt" hidden></div>
      <div id="toast-area" class="toast-area" aria-live="polite"></div>
      <div id="modal" class="modal-backdrop" hidden><section class="modal-card" role="dialog" aria-modal="true"></section></div>
      <div id="touch-controls" class="touch-controls" aria-label="Touch-Steuerung">
        <div class="dpad"><button data-touch="up" aria-label="Nach oben">▲</button><button data-touch="left" aria-label="Nach links">◀</button><button data-touch="down" aria-label="Nach unten">▼</button><button data-touch="right" aria-label="Nach rechts">▶</button></div>
        <button class="action" data-touch="action" aria-label="Interagieren">E</button>
      </div>`;
    this.modal = root.querySelector('#modal')!; this.hudXp = root.querySelector('#hud-xp')!; this.hudProgress = root.querySelector('#hud-progress')!; this.prompt = root.querySelector('#interaction-prompt')!; this.toastArea = root.querySelector('#toast-area')!;
    root.querySelector('#menu-button')!.addEventListener('click', () => this.showProgress());
    mountTouchControls(root.querySelector<HTMLElement>('#touch-controls')!);
  }

  updateHud(v: { xp:number; level:{level:number;title:string}; overall:number; solved:number; totalSituations:number }) {
    const level = this.root.querySelector('#hud-level')!; level.textContent = `Level ${v.level.level} · ${v.level.title}`;
    this.hudXp.textContent = `${v.xp} XP`; this.hudProgress.textContent = `Rathaus ${v.overall} % · Fälle ${v.solved}/${v.totalSituations}`;
  }

  setPrompt(text?: string) { this.prompt.hidden = !text; this.prompt.textContent = text || ''; }
  showToast(message: string) { const t = el('div','toast',message); this.toastArea.append(t); setTimeout(()=>t.remove(), 3600); }

  private open(title: string) {
    this.inputLocked = true; this.modal.hidden = false; const card = this.modal.querySelector<HTMLElement>('.modal-card')!; card.replaceChildren();
    const h = el('h2','modal-title',title); card.append(h); return card;
  }
  close() { this.modal.hidden = true; this.inputLocked = false; }

  showMessage(title: string, message: string) {
    const card = this.open(title); card.append(el('p','modal-text',message)); const b = el('button','primary','Weiter'); b.addEventListener('click',()=>this.close()); card.append(b); b.focus();
  }

  showDialog(npc: Npc, onComplete: (dialogKey:string)=>void, onSituation: ()=>void) {
    const dialog = npc.dialogs[0];
    if (!dialog || !dialog.steps.length) { this.showMessage(npc.displayName, 'Diese Person hat aktuell noch keinen gepflegten Dialog.'); return; }
    let index = 0;
    const card = this.open(dialog.title || npc.displayName);
    const speaker = el('div','speaker'); const text = el('p','modal-text'); const actions = el('div','modal-actions'); card.append(speaker,text,actions);
    const render = () => {
      const step = dialog.steps[index]; speaker.textContent = `${step.speaker} · ${npc.role}`; text.textContent = step.text; actions.replaceChildren();
      if (step.choices?.length) {
        step.choices.forEach(choice => { const b=el('button','choice',choice.label); b.addEventListener('click',()=>{ if (choice.responseText) text.textContent = choice.responseText; index = choice.nextStepIndex ?? index+1; if (index >= dialog.steps.length) finish(); else setTimeout(render,180); }); actions.append(b); });
      } else {
        const b=el('button','primary', index === dialog.steps.length-1 ? 'Gespräch abschließen' : 'Weiter'); b.addEventListener('click',()=>{ index++; if(index>=dialog.steps.length) finish(); else render(); }); actions.append(b); b.focus();
      }
    };
    const finish = () => {
      onComplete(dialog.key); actions.replaceChildren(); text.textContent = 'Du kannst den Bereich weiter erkunden oder direkt eine Praxissituation ausprobieren.';
      const close=el('button','secondary','Weiter erkunden'); close.addEventListener('click',()=>this.close());
      const practice=el('button','primary','Praxissituation starten'); practice.addEventListener('click',()=>{ this.close(); onSituation(); }); actions.append(close,practice); practice.focus();
    };
    render();
  }

  showSituation(s: Situation, onResolve: (choice: SituationChoice)=>number) {
    const card = this.open(s.title); card.append(el('div','eyebrow',`${s.counterpartRole} · Schwierigkeit ${s.difficulty}`), el('p','scenario',s.scenario), el('blockquote','citizen-line',s.dialogText));
    const instruction = el('p','instruction','Wie gehst du als Nächstes vor?'); const choices = el('div','choice-list'); const feedback = el('div','feedback'); card.append(instruction, choices, feedback);
    if (!s.choices?.length) {
      instruction.textContent = 'Für diese Situation sind im Backend noch keine Antwortmöglichkeiten gepflegt.';
      const close = el('button','primary','Zurück'); close.addEventListener('click',()=>this.close()); card.append(close); close.focus(); return;
    }
    s.choices.forEach(choice => {
      const b = el('button','choice',choice.text); b.addEventListener('click',()=>{
        choices.querySelectorAll('button').forEach(x => (x as HTMLButtonElement).disabled=true);
        const xp = onResolve(choice); const result = choice.rating === 'BEST' ? 'Sehr gute Entscheidung' : choice.rating === 'PARTIAL' ? 'Vertretbarer Ansatz' : 'Hier gibt es einen besseren Weg';
        feedback.replaceChildren(el('h3','feedback-title',result), el('p','modal-text',choice.feedback), el('p','explanation',s.explanation), el('strong','xp-award', xp > 0 ? `+${xp} XP` : 'Fall bereits abgeschlossen'));
        const next = el('button','primary','Fall abschließen'); next.addEventListener('click',()=>this.close()); feedback.append(next); next.focus();
      }); choices.append(b);
    });
  }

  showProgress() {
    const card = this.open('Dein Rathaus-Fortschritt');
    const intro = el('p','modal-text',this.data.config.interiorDisclaimer || 'Die Innenräume sind spielerisch gestaltet.'); card.append(intro);
    const grid = el('div','progress-grid');
    for (const dep of this.data.departments) {
      const solved = dep.situations.filter(s=>this.progress.solvedSituations.includes(s.key)).length;
      const visited = this.progress.visitedDepartments.includes(dep.slug);
      const percent=departmentProgress(dep,this.progress); const item=el('div','progress-item'); item.append(el('strong','',dep.name),el('span','',`${percent}% · ${visited?'Besucht':'Noch offen'} · ${solved}/${dep.situations.length} Fälle`)); grid.append(item);
    }
    card.append(grid);
    const ach = el('p','modal-text',`Achievements: ${this.progress.achievements.length}/${this.data.achievements.length} · Quests: ${this.progress.completedQuests.length}/${this.data.quests.length}`); card.append(ach);
    const unlocked=this.data.achievements.filter(a=>this.progress.achievements.includes(a.key)); if(unlocked.length){card.append(el('h3','section-title','Freigeschaltete Achievements'));const list=el('ul','compact-list');unlocked.forEach(a=>list.append(el('li','',a.title)));card.append(list);}
    const openQuests=this.data.quests.filter(q=>this.progress.activeQuests.includes(q.key)&&!this.progress.completedQuests.includes(q.key));card.append(el('h3','section-title','Offene Aufgaben'));const qList=el('ul','compact-list');if(openQuests.length)openQuests.forEach(q=>qList.append(el('li','',`${q.title}: ${q.description}`)));else qList.append(el('li','',this.progress.completedQuests.length?'Alle angenommenen Aufgaben abgeschlossen.':'Sprich mit Mitarbeitenden, um Aufgaben zu erhalten.'));card.append(qList);
    const close=el('button','primary','Zurück zum Rathaus'); close.addEventListener('click',()=>this.close()); card.append(close); close.focus();
  }
}
