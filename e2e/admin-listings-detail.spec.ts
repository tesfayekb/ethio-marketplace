import { en } from "../src/i18n/locales/en";
import { expect, test } from "./fixtures";
import { seedListingRow } from "./helpers/listing-seed";
import { destroyLocation, seedScratchChain } from "./helpers/locations";
import { scratchPictures } from "./helpers/photos";
import { expectPicturesFit } from "./helpers/pictures";
import {
  destroyCategoryBranch,
  destroyListingsOf,
  leaseSeller,
  rand,
  RUN,
  seedCategoryBranch,
} from "./helpers/posting";
import { signInStaff } from "./helpers/staff-factor";
import { gotoReady, signInJobSuperAdmin, stepUpIfPrompted } from "./helpers/ui";
import { adminClient, grantScratchRole, leaseUser } from "./helpers/users";

/**
 * One listing in the staff console (A6.5, A7.6): Allow shows a photo kept hidden for review to buyers;
 * the edit page opened directly by a staff member who may view listings but not enforce draws the
 * form, and its save is refused by the door with nothing written (INC-1363 holds the gate's gap).
 * Every seller, listing, place, category and role is a scratch row of this file, removed in
 * afterEach (J1, J3); DB truth through the service client (J4).
 */

type Row = Record<string, unknown>;

test.describe("ADMIN LISTINGS — one listing", () => {
  const sellers: string[] = [];
  const regions: string[] = [];
  const branches: string[][] = [];
  const roles: string[] = [];
  const pictures = scratchPictures();

  test.afterEach(async () => {
    const supabase = adminClient();
    for (const sellerId of sellers.splice(0)) await destroyListingsOf(sellerId);
    await pictures.cleanup();
    for (const slug of regions.splice(0)) await destroyLocation(slug);
    for (const branch of branches.splice(0)) await destroyCategoryBranch(branch);
    for (const roleId of roles.splice(0)) {
      for (const table of ["role_permissions", "user_roles"] as const) {
        const removed = await supabase.from(table).delete().eq("role_id", roleId);
        if (removed.error) throw new Error(`[e2e:ald] ${table} reap: ${removed.error.message}`);
      }
      const role = await supabase.from("roles").delete().eq("id", roleId);
      if (role.error) throw new Error(`[e2e:ald] role reap: ${role.error.message}`);
    }
  });

  /** A live scratch listing with a public-named seller, in its own category and place. */
  async function liveListing() {
    const seller = await leaseSeller({ alias: true, named: true });
    sellers.push(seller.id);
    const { parent, leaf } = await seedCategoryBranch();
    branches.push([parent.slug as string, leaf.slug as string]);
    const chain = await seedScratchChain("ET");
    regions.push(chain.region.slug as string);
    const now = new Date().toISOString();
    const data = await seedListingRow(
      {
        category_id: leaf.id,
        seller_id: seller.id,
        location_id: chain.city.id,
        home_country_code: "ET",
        title: `E2E admin listing ${RUN.replace(/[0-9]/g, "x")} ${rand().replace(/[0-9]/g, "x")}`,
        description: "e2e scratch listing for the admin console",
        price_mode: "fixed",
        price_amount: 100,
        price_currency: "ETB",
        price_period: "once",
        contact_pref: { messages: true },
        status: "active",
        tier: "regular",
        published_at: now,
        published_first_at: now,
      },
      { tag: "ald", select: "title" },
    );
    const located = await adminClient()
      .from("listing_locations")
      .insert({ listing_id: data.id, location_id: chain.city.id, position: 1 });
    if (located.error) throw new Error(`[e2e:ald] coverage: ${located.error.message}`);
    return { id: data.id, title: String(data["title"]) };
  }

  /** A stored photo kept hidden for review, with the review the screening wrote (as register_listing_photo). */
  async function heldPhoto(listingId: string): Promise<string> {
    const photoId = await pictures.seedShapedPhoto(listingId, "landscape");
    const supabase = adminClient();
    const held = await supabase
      .from("listing_photos")
      .update({ unscreened: true })
      .eq("id", photoId);
    if (held.error) throw new Error(`[e2e:ald] holding the photo: ${held.error.message}`);
    const review = await supabase.from("listing_photo_reviews").insert({
      photo_id: photoId,
      listing_id: listingId,
      label: "fail",
      code: "weapon",
      evidence: "e2e",
    });
    if (review.error) throw new Error(`[e2e:ald] the photo's review: ${review.error.message}`);
    return photoId;
  }

  async function photoTruth(photoId: string): Promise<Row> {
    const { data, error } = await adminClient()
      .from("listing_photos")
      .select("unscreened")
      .eq("id", photoId)
      .single();
    if (error || !data) throw new Error(`[e2e:ald] reading the photo: ${error?.message}`);
    return data;
  }

  test("AL-34 Allow on the listing's photos card shows a photo kept for review to buyers, through the second factor uf:A6.5", async ({
    page,
  }) => {
    const live = await liveListing();
    const held = await heldPhoto(live.id);

    const { user, secret } = await signInJobSuperAdmin(page);
    await gotoReady(page, `/admin/listings/${live.id}`);
    const card = page.getByTestId("listing-photos");
    const item = card.locator(`[data-testid="listing-photos-item"][data-photo-id="${held}"]`);
    await expect(item).toBeVisible({ timeout: 20000 });
    await expectPicturesFit(page, item);
    await item.getByTestId("listing-photos-allow").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("listing-notice")).toHaveText(
      en["admin.listings.photos.allowed"],
      { timeout: 20000 },
    );
    await expect(item.getByTestId("listing-photos-allow")).toHaveCount(0);

    expect(await photoTruth(held)).toEqual({ unscreened: false });
    const { data: review, error } = await adminClient()
      .from("listing_photo_reviews")
      .select("decision, decided_by")
      .eq("photo_id", held)
      .single();
    if (error) throw new Error(`[e2e:ald] reading the review: ${error.message}`);
    expect(review).toEqual({ decision: "allowed", decided_by: user.id });
  });

  test("AL-35 the edit page opened directly by a staff member who may view but not enforce draws the form; its save is refused and nothing is written (INC-1363) uf:A7.6", async ({
    page,
  }) => {
    const live = await liveListing();
    const viewer = await leaseUser();
    await grantScratchRole(
      viewer.id,
      [
        ["admin_panel", "access"],
        ["listings", "view"],
      ],
      roles,
    );
    const { secret } = await signInStaff(page, viewer);

    await gotoReady(page, `/admin/listings/${live.id}/edit`);
    await expect(page.getByTestId("post-edit-reason-box")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("post-edit-reason-misleading").click();
    await page.locator('[data-testid="post-review-edit"][data-step="5"]').click();
    await expect(page.getByTestId("post-step-5")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("post-title").click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.press("Backspace");
    await page.keyboard.type(`Refused title ${rand().replace(/[0-9]/g, "x")}`);
    await page.getByTestId("post-next").click();
    await stepUpIfPrompted(page, secret);

    await expect(page.getByTestId("post-edit-problem")).toHaveText(
      en["admin.listings.move.error.denied"],
      { timeout: 20000 },
    );
    await expect(page.getByTestId("post-step-5")).toBeVisible();
    const { data: stored, error } = await adminClient()
      .from("listings")
      .select("status, title")
      .eq("id", live.id)
      .single();
    if (error) throw new Error(`[e2e:ald] reading the listing: ${error.message}`);
    expect(stored).toEqual({ status: "active", title: live.title });
    const revisions = await adminClient()
      .from("listing_revisions")
      .select("kind")
      .eq("listing_id", live.id);
    if (revisions.error) throw new Error(`[e2e:ald] revisions: ${revisions.error.message}`);
    expect(revisions.data ?? []).toEqual([]);
  });
});
