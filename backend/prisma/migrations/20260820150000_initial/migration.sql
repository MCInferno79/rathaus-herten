CREATE TYPE "SituationRating" AS ENUM ('BEST', 'PARTIAL', 'POOR');
CREATE TYPE "QuestType" AS ENUM ('VISIT_DEPARTMENT', 'TALK_TO_NPC', 'SOLVE_SITUATION', 'DISCOVER_ROOM');

CREATE TABLE "AdminUser" (
  "id" TEXT NOT NULL,
  "username" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AdminUser_username_key" ON "AdminUser"("username");

CREATE TABLE "Department" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "shortName" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "tasks" JSONB NOT NULL,
  "location" TEXT NOT NULL,
  "icon" TEXT NOT NULL,
  "unlockCondition" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Department_slug_key" ON "Department"("slug");

CREATE TABLE "Room" (
  "id" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "floor" INTEGER NOT NULL DEFAULT 0,
  "x" INTEGER NOT NULL,
  "y" INTEGER NOT NULL,
  "width" INTEGER NOT NULL,
  "height" INTEGER NOT NULL,
  "description" TEXT,
  "departmentId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Room_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Room_code_key" ON "Room"("code");

CREATE TABLE "Npc" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "displayName" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "sprite" TEXT NOT NULL,
  "x" INTEGER NOT NULL,
  "y" INTEGER NOT NULL,
  "interactionCondition" JSONB,
  "departmentId" TEXT,
  "roomId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Npc_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Npc_key_key" ON "Npc"("key");

CREATE TABLE "Dialog" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "npcId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Dialog_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Dialog_key_key" ON "Dialog"("key");

CREATE TABLE "DialogStep" (
  "id" TEXT NOT NULL,
  "dialogId" TEXT NOT NULL,
  "orderIndex" INTEGER NOT NULL,
  "speaker" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "condition" JSONB,
  "action" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DialogStep_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "DialogStep_dialogId_orderIndex_key" ON "DialogStep"("dialogId", "orderIndex");
CREATE INDEX "DialogStep_dialogId_idx" ON "DialogStep"("dialogId");

CREATE TABLE "DialogChoice" (
  "id" TEXT NOT NULL,
  "dialogStepId" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "responseText" TEXT,
  "nextStepIndex" INTEGER,
  "condition" JSONB,
  "action" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DialogChoice_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "DialogChoice_dialogStepId_idx" ON "DialogChoice"("dialogStepId");

CREATE TABLE "Situation" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "departmentId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "difficulty" INTEGER NOT NULL DEFAULT 1,
  "scenario" TEXT NOT NULL,
  "counterpartRole" TEXT NOT NULL,
  "dialogText" TEXT NOT NULL,
  "explanation" TEXT NOT NULL,
  "points" INTEGER NOT NULL DEFAULT 10,
  "xp" INTEGER NOT NULL DEFAULT 20,
  "prerequisites" JSONB,
  "nextSituationKey" TEXT,
  "tags" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Situation_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Situation_key_key" ON "Situation"("key");
CREATE INDEX "Situation_departmentId_idx" ON "Situation"("departmentId");

CREATE TABLE "SituationChoice" (
  "id" TEXT NOT NULL,
  "situationId" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "rating" "SituationRating" NOT NULL,
  "feedback" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SituationChoice_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "SituationChoice_situationId_idx" ON "SituationChoice"("situationId");

CREATE TABLE "Quest" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "departmentId" TEXT,
  "giverNpcId" TEXT,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "type" "QuestType" NOT NULL,
  "target" JSONB NOT NULL,
  "xp" INTEGER NOT NULL DEFAULT 25,
  "rewardText" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Quest_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Quest_key_key" ON "Quest"("key");

CREATE TABLE "Achievement" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "icon" TEXT NOT NULL,
  "criteria" JSONB NOT NULL,
  "xp" INTEGER NOT NULL DEFAULT 10,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Achievement_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Achievement_key_key" ON "Achievement"("key");

CREATE TABLE "Configuration" (
  "key" TEXT NOT NULL,
  "value" JSONB NOT NULL,
  "description" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Configuration_pkey" PRIMARY KEY ("key")
);

ALTER TABLE "Room" ADD CONSTRAINT "Room_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Npc" ADD CONSTRAINT "Npc_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Npc" ADD CONSTRAINT "Npc_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Dialog" ADD CONSTRAINT "Dialog_npcId_fkey" FOREIGN KEY ("npcId") REFERENCES "Npc"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "DialogStep" ADD CONSTRAINT "DialogStep_dialogId_fkey" FOREIGN KEY ("dialogId") REFERENCES "Dialog"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DialogChoice" ADD CONSTRAINT "DialogChoice_dialogStepId_fkey" FOREIGN KEY ("dialogStepId") REFERENCES "DialogStep"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Situation" ADD CONSTRAINT "Situation_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SituationChoice" ADD CONSTRAINT "SituationChoice_situationId_fkey" FOREIGN KEY ("situationId") REFERENCES "Situation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Quest" ADD CONSTRAINT "Quest_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Quest" ADD CONSTRAINT "Quest_giverNpcId_fkey" FOREIGN KEY ("giverNpcId") REFERENCES "Npc"("id") ON DELETE SET NULL ON UPDATE CASCADE;
