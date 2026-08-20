import type { BootstrapData, Department, Npc, Situation, SituationRating } from '../data/types';
import { achievementMet, departmentProgress, levelForXp, overallProgress, questMet, ratingXp, saveProgress, type GameProgress } from '../lib/progress';
import type { UIController } from '../ui/UIController';

class GameRuntime {
  data!: BootstrapData;
  progress!: GameProgress;
  ui!: UIController;

  init(data: BootstrapData, progress: GameProgress, ui: UIController) {
    this.data = data; this.progress = progress; this.ui = ui; this.refresh();
  }

  persist() {
    const ok = saveProgress(this.progress);
    if (!ok) this.ui.showToast('Spielstand konnte im Browser nicht gespeichert werden.');
    this.refresh();
  }

  refresh() {
    if (!this.data || !this.progress || !this.ui) return;
    this.ui.updateHud({
      xp: this.progress.xp,
      level: levelForXp(this.progress.xp, this.data.config.levelTable),
      overall: overallProgress(this.data, this.progress),
      solved: this.progress.solvedSituations.length,
      totalSituations: this.data.departments.reduce((n,d) => n+d.situations.length, 0)
    });
  }

  addXp(xp: number) { this.progress.xp += Math.max(0, xp); }

  visitDepartment(slug: string) {
    if (!this.progress.visitedDepartments.includes(slug)) {
      this.progress.visitedDepartments.push(slug); this.addXp(10); this.ui.showToast(`Bereich entdeckt: ${this.department(slug)?.name ?? slug} (+10 XP)`); this.evaluateRewards(); this.persist();
    }
  }

  visitRoom(code: string) {
    if (!this.progress.visitedRooms.includes(code)) { this.progress.visitedRooms.push(code); this.evaluateRewards(); this.persist(); }
  }

  completeDialog(npc: Npc, dialogKey: string) {
    if (!this.progress.completedDialogs.includes(dialogKey)) {
      this.progress.completedDialogs.push(dialogKey); this.addXp(15); this.ui.showToast(`Gespräch abgeschlossen (+15 XP)`);
      for (const q of this.data.quests.filter(q => q.giverNpcId === npc.id && !this.progress.activeQuests.includes(q.key) && !this.progress.completedQuests.includes(q.key))) {
        this.progress.activeQuests.push(q.key); this.ui.showToast(`Neue Aufgabe: ${q.title}`);
      }
      this.evaluateRewards(); this.persist();
    }
    const dep = this.data.departments.find(d => d.id === npc.departmentId); if (dep) this.visitDepartment(dep.slug);
  }

  solveSituation(situation: Situation, rating: SituationRating) {
    if (this.progress.solvedSituations.includes(situation.key)) return 0;
    const xp = ratingXp(situation.xp, rating);
    this.progress.solvedSituations.push(situation.key); this.addXp(xp); this.evaluateRewards(); this.persist(); return xp;
  }

  evaluateRewards() {
    let extra = 0;
    for (const a of this.data.achievements) {
      if (!this.progress.achievements.includes(a.key) && achievementMet(a, this.data, this.progress)) {
        this.progress.achievements.push(a.key); extra += a.xp; this.ui.showToast(`Achievement: ${a.title} (+${a.xp} XP)`);
      }
    }
    for (const q of this.data.quests) {
      if (this.progress.activeQuests.includes(q.key) && !this.progress.completedQuests.includes(q.key) && questMet(q, this.data, this.progress)) {
        this.progress.completedQuests.push(q.key); extra += q.xp; this.ui.showToast(`Quest geschafft: ${q.title} (+${q.xp} XP)`);
      }
    }
    if (extra) this.progress.xp += extra;
  }

  department(slug: string) { return this.data.departments.find(d => d.slug === slug); }
  departmentById(id?: string | null) { return this.data.departments.find(d => d.id === id); }
  nextSituation(department: Department) { return department.situations.find(s => !this.progress.solvedSituations.includes(s.key)); }
  departmentProgress(d: Department) { return departmentProgress(d, this.progress); }
}

export const runtime = new GameRuntime();
