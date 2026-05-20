-- Add restaurant reservation models (Restaurant, RestaurantSection, RestaurantTable, RestaurantReservation)

-- CreateEnum
CREATE TYPE "RestaurantReservationStatus" AS ENUM ('pending', 'confirmed', 'seated', 'completed', 'no_show', 'cancelled', 'waitlisted');

-- CreateEnum
CREATE TYPE "RestaurantReservationSource" AS ENUM ('direct', 'website', 'phone', 'walk_in', 'import_quandoo', 'import_resmio', 'import_other');

-- CreateEnum
CREATE TYPE "RestaurantTableShape" AS ENUM ('round', 'square', 'rectangle');

-- CreateTable
CREATE TABLE "Restaurant" (
    "id" TEXT NOT NULL,
    "teamId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'Europe/Berlin',
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "address" TEXT,
    "city" TEXT,
    "postalCode" TEXT,
    "country" TEXT NOT NULL DEFAULT 'DE',
    "phone" TEXT,
    "email" TEXT,
    "websiteUrl" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Restaurant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RestaurantSection" (
    "id" TEXT NOT NULL,
    "restaurantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RestaurantSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RestaurantTable" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "minPartySize" INTEGER NOT NULL DEFAULT 1,
    "maxPartySize" INTEGER NOT NULL,
    "shape" "RestaurantTableShape" NOT NULL DEFAULT 'square',
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "positionX" DOUBLE PRECISION,
    "positionY" DOUBLE PRECISION,
    "isCombinable" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RestaurantTable_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RestaurantReservation" (
    "id" TEXT NOT NULL,
    "restaurantId" TEXT NOT NULL,
    "tableId" TEXT,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "partySize" INTEGER NOT NULL,
    "guestName" TEXT NOT NULL,
    "guestEmail" TEXT,
    "guestPhone" TEXT,
    "status" "RestaurantReservationStatus" NOT NULL DEFAULT 'pending',
    "source" "RestaurantReservationSource" NOT NULL DEFAULT 'direct',
    "specialRequests" TEXT,
    "internalNotes" TEXT,
    "depositCents" INTEGER,
    "depositCurrency" TEXT,
    "externalRef" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RestaurantReservation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Restaurant_teamId_key" ON "Restaurant"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "Restaurant_slug_key" ON "Restaurant"("slug");

-- CreateIndex
CREATE INDEX "Restaurant_slug_idx" ON "Restaurant"("slug");

-- CreateIndex
CREATE INDEX "RestaurantSection_restaurantId_idx" ON "RestaurantSection"("restaurantId");

-- CreateIndex
CREATE UNIQUE INDEX "RestaurantSection_restaurantId_name_key" ON "RestaurantSection"("restaurantId", "name");

-- CreateIndex
CREATE INDEX "RestaurantTable_sectionId_idx" ON "RestaurantTable"("sectionId");

-- CreateIndex
CREATE UNIQUE INDEX "RestaurantTable_sectionId_name_key" ON "RestaurantTable"("sectionId", "name");

-- CreateIndex
CREATE INDEX "RestaurantReservation_restaurantId_startTime_idx" ON "RestaurantReservation"("restaurantId", "startTime");

-- CreateIndex
CREATE INDEX "RestaurantReservation_tableId_startTime_idx" ON "RestaurantReservation"("tableId", "startTime");

-- CreateIndex
CREATE INDEX "RestaurantReservation_status_idx" ON "RestaurantReservation"("status");

-- CreateIndex
CREATE INDEX "RestaurantReservation_externalRef_idx" ON "RestaurantReservation"("externalRef");

-- AddForeignKey
ALTER TABLE "Restaurant" ADD CONSTRAINT "Restaurant_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RestaurantSection" ADD CONSTRAINT "RestaurantSection_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RestaurantTable" ADD CONSTRAINT "RestaurantTable_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "RestaurantSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RestaurantReservation" ADD CONSTRAINT "RestaurantReservation_restaurantId_fkey" FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RestaurantReservation" ADD CONSTRAINT "RestaurantReservation_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "RestaurantTable"("id") ON DELETE SET NULL ON UPDATE CASCADE;
