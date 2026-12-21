-- CreateEnum
CREATE TYPE "registration_status" AS ENUM ('confirmed', 'waitlisted', 'cancelled');

-- CreateTable
CREATE TABLE "events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" TEXT NOT NULL,
    "starts_at" TIMESTAMPTZ(3) NOT NULL,
    "capacity" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "registrations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "seq" BIGSERIAL NOT NULL,
    "event_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "status" "registration_status" NOT NULL,
    "cancel_token_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "promoted_at" TIMESTAMPTZ(3),
    "cancelled_at" TIMESTAMPTZ(3),

    CONSTRAINT "registrations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "registrations_cancel_token_hash_key" ON "registrations"("cancel_token_hash");

-- CreateIndex
CREATE INDEX "registrations_queue" ON "registrations"("event_id", "status", "seq");

-- AddForeignKey
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Written by hand: Prisma's schema language cannot express the rules below.

-- One active sign-up per event and email, ignoring case. Cancelled rows do not count,
-- so a person can sign up again after cancelling.
CREATE UNIQUE INDEX "registrations_active_email" ON "registrations"("event_id", lower("email")) WHERE "status" <> 'cancelled';

ALTER TABLE "events"
    ADD CONSTRAINT "events_title_length" CHECK (length("title") BETWEEN 1 AND 200),
    ADD CONSTRAINT "events_capacity_range" CHECK ("capacity" BETWEEN 1 AND 10000);

ALTER TABLE "registrations"
    ADD CONSTRAINT "registrations_name_length" CHECK (length("name") BETWEEN 1 AND 100);
