export type SituationRating = 'BEST' | 'PARTIAL' | 'POOR';

export interface DialogChoice { id: string; label: string; responseText?: string | null; nextStepIndex?: number | null; condition?: unknown; action?: unknown; }
export interface DialogStep { id: string; orderIndex: number; speaker: string; text: string; action?: any; condition?: any; choices: DialogChoice[]; }
export interface Dialog { id: string; key: string; title: string; steps: DialogStep[]; }
export interface Npc { id: string; key: string; displayName: string; role: string; description: string; sprite: string; x: number; y: number; departmentId?: string | null; roomId?: string | null; dialogs: Dialog[]; }
export interface Room { id: string; code: string; name: string; floor: number; x: number; y: number; width: number; height: number; description?: string | null; departmentId?: string | null; }
export interface SituationChoice { id: string; text: string; rating: SituationRating; feedback: string; }
export interface Situation { id: string; key: string; departmentId: string; title: string; difficulty: number; scenario: string; counterpartRole: string; dialogText: string; explanation: string; points: number; xp: number; tags: unknown; choices: SituationChoice[]; }
export interface Department { id: string; slug: string; name: string; shortName: string; description: string; tasks: string[]; location: string; icon: string; rooms: Room[]; npcs: Npc[]; situations: Situation[]; }
export interface Achievement { id: string; key: string; title: string; description: string; icon: string; criteria: any; xp: number; }
export interface Quest { id: string; key: string; departmentId?: string | null; giverNpcId?: string | null; title: string; description: string; type: 'VISIT_DEPARTMENT'|'TALK_TO_NPC'|'SOLVE_SITUATION'|'DISCOVER_ROOM'; target: any; xp: number; rewardText: string; }
export interface LevelRow { level: number; minXp: number; title: string; }
export interface BootstrapData { version: number; config: { gameTitle?: string; interiorDisclaimer?: string; levelTable?: LevelRow[]; [key: string]: any; }; departments: Department[]; achievements: Achievement[]; quests: Quest[]; }
