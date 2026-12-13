-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_organization_memberships" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "member_role" TEXT NOT NULL DEFAULT 'FOLLOWER',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "department" TEXT,
    "joined_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "organization_memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "organization_memberships_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_organization_memberships" ("department", "id", "joined_at", "member_role", "organization_id", "user_id") SELECT "department", "id", "joined_at", "member_role", "organization_id", "user_id" FROM "organization_memberships";
DROP TABLE "organization_memberships";
ALTER TABLE "new_organization_memberships" RENAME TO "organization_memberships";
CREATE INDEX "organization_memberships_organization_id_idx" ON "organization_memberships"("organization_id");
CREATE UNIQUE INDEX "organization_memberships_user_id_organization_id_key" ON "organization_memberships"("user_id", "organization_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
