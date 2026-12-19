-- AlterTable
ALTER TABLE "bus_route_assignments" ADD COLUMN     "schedule_id" UUID;

-- AlterTable
ALTER TABLE "trips" ADD COLUMN     "shift_id" UUID,
ADD COLUMN     "trip_date" DATE;

-- CreateIndex
CREATE INDEX "bus_route_assignments_schedule_idx" ON "bus_route_assignments"("schedule_id");

-- CreateIndex
CREATE INDEX "trips_schedule_date_idx" ON "trips"("schedule_id", "trip_date");

-- AddForeignKey
ALTER TABLE "bus_route_assignments" ADD CONSTRAINT "bus_route_assignments_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "schedules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "shifts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
