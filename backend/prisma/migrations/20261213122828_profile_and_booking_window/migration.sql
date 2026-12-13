-- AlterTable
ALTER TABLE "events" ADD COLUMN "booking_close_at" DATETIME;
ALTER TABLE "events" ADD COLUMN "booking_open_at" DATETIME;

-- AlterTable
ALTER TABLE "users" ADD COLUMN "affiliation" TEXT;
ALTER TABLE "users" ADD COLUMN "avatar_url" TEXT;
ALTER TABLE "users" ADD COLUMN "bio" TEXT;
ALTER TABLE "users" ADD COLUMN "department" TEXT;
ALTER TABLE "users" ADD COLUMN "phone" TEXT;
