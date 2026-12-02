ALTER TYPE "IntegrationProvider" ADD VALUE IF NOT EXISTS 'YOUTUBE';

ALTER TABLE "Livestream" DROP CONSTRAINT IF EXISTS "Livestream_birthdayWebsiteId_fkey";
ALTER TABLE "Livestream" DROP CONSTRAINT IF EXISTS "Livestream_channelId_fkey";
DROP TABLE IF EXISTS "LivestreamChannel";

ALTER TABLE "Livestream" RENAME COLUMN "birthdayWebsiteId" TO "eventId";
ALTER TABLE "Livestream" RENAME COLUMN "status" TO "streamStatus";
ALTER TABLE "Livestream" RENAME COLUMN "scheduledAt" TO "scheduledStartTime";
ALTER TABLE "Livestream" RENAME COLUMN "startedAt" TO "actualStartTime";

ALTER TABLE "Livestream"
  ADD COLUMN IF NOT EXISTS "customerId" TEXT,
  ADD COLUMN IF NOT EXISTS "connectedAccountId" TEXT,
  ADD COLUMN IF NOT EXISTS "youtubeChannelId" TEXT,
  ADD COLUMN IF NOT EXISTS "title" TEXT NOT NULL DEFAULT 'Birthday Live Celebration',
  ADD COLUMN IF NOT EXISTS "description" TEXT,
  ADD COLUMN IF NOT EXISTS "privacyStatus" TEXT NOT NULL DEFAULT 'public',
  ADD COLUMN IF NOT EXISTS "ingestUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "encryptedStreamKey" TEXT,
  ADD COLUMN IF NOT EXISTS "enabled" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "showReplay" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "replayUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "viewerCount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "errorMessage" TEXT;

UPDATE "Livestream" l
SET "customerId" = w."userId"
FROM "Website" w
WHERE w."id" = l."eventId";

DELETE FROM "Livestream" WHERE "customerId" IS NULL;
ALTER TABLE "Livestream" ALTER COLUMN "customerId" SET NOT NULL;
ALTER TABLE "Livestream" DROP COLUMN IF EXISTS "channelId";

CREATE UNIQUE INDEX IF NOT EXISTS "Livestream_youtubeBroadcastId_key" ON "Livestream"("youtubeBroadcastId") WHERE "youtubeBroadcastId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "Livestream_customerId_idx" ON "Livestream"("customerId");
CREATE INDEX IF NOT EXISTS "Livestream_eventId_idx" ON "Livestream"("eventId");
CREATE INDEX IF NOT EXISTS "Livestream_connectedAccountId_idx" ON "Livestream"("connectedAccountId");
CREATE INDEX IF NOT EXISTS "Livestream_youtubeChannelId_idx" ON "Livestream"("youtubeChannelId");
CREATE INDEX IF NOT EXISTS "Livestream_streamStatus_idx" ON "Livestream"("streamStatus");
CREATE INDEX IF NOT EXISTS "Livestream_scheduledStartTime_idx" ON "Livestream"("scheduledStartTime");

ALTER TABLE "Livestream" ADD CONSTRAINT "Livestream_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Livestream" ADD CONSTRAINT "Livestream_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Website"("id") ON DELETE CASCADE ON UPDATE CASCADE;
