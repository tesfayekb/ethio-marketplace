import { expect, test } from "./fixtures";
import { destroyAttribute } from "./helpers/admin-attributes";
import { asPerson, type RestCaller } from "./helpers/door-callers";
import { destroyCategoryBranch, seedCategoryBranch } from "./helpers/posting";
import { reapRoles } from "./helpers/screening-moves";
import { freshSeller, scratchStaffer } from "./helpers/screening-paths";
import { adminClient, leaseUser } from "./helpers/users";

/**
 * cursor-stage2-scr (contract S1 to S5) — A SELLER'S USUAL ROLES, at the doors.
 *
 * SPF-1 a seller keeps a usual role for the question a scratch group asks and reads it back;
 *       another person's read holds none.
 * SPF-2 a role the group does not offer, `other`, a question the group does not ask and a category
 *       that is not top-level are each refused, with nothing written.
 * SPF-3 a member is refused `admin_seller_profile`; staff read the person's usual role and one
 *       history row after "selling as" changes.
 *
 * J1, J3: each test makes its own group (a scratch folder with one leaf), links a scratch role
 * question to the leaf, and the afterEach removes both. The usual roles go with the group.
 */

type Question = {
  attr_key: string;
  usual: string | null;
  source: string | null;
  options: { value: string }[];
};
type Profile = { groups: { group: string; questions: Question[] }[] };

const branches: string[][] = [];
const questions: string[] = [];
const roles: string[] = [];

/** A scratch group asking one role question: `owner` is offered, `broker` is not. */
async function seedRoleGroup() {
  const branch = await seedCategoryBranch();
  branches.push([branch.leaf.slug, branch.parent.slug]);
  const key = `listed_by-e2e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  questions.push(key);
  const attribute = await adminClient()
    .from("attributes")
    .insert({
      attr_key: key,
      name_en: key,
      attr_type: "single_select",
      options: [
        { value: "owner", label_en: "Owner" },
        { value: "broker", label_en: "Broker" },
        { value: "other", label_en: "Other" },
      ],
    })
    .select("id")
    .single();
  if (attribute.error || !attribute.data)
    throw new Error(`[e2e:spf] seeding the question failed: ${attribute.error?.message}`);
  const link = await adminClient()
    .from("category_attribute_links")
    .insert({
      category_id: branch.leaf.id,
      attribute_id: attribute.data.id,
      display_order: 1,
      allowed_options: ["owner", "other"],
    });
  if (link.error) throw new Error(`[e2e:spf] linking the question failed: ${link.error.message}`);
  return { group: branch.parent.id, leaf: branch.leaf.id, key };
}

/** The scratch group's one question, as the caller's own reader answers it. */
async function questionOf(caller: RestCaller, group: string): Promise<Question> {
  const answer = await caller.rpc("my_seller_profile");
  expect(answer.error).toBeNull();
  const found = (answer.data as Profile).groups.find((entry) => entry.group === group);
  const question = found?.questions[0];
  if (!question) throw new Error("[e2e:spf] the scratch group's question is not listed");
  return question;
}

async function usualRows(userId: string) {
  const { data, error } = await adminClient()
    .from("seller_usual_roles")
    .select("group_id, attr_key, role, source")
    .eq("user_id", userId);
  if (error) throw new Error(`[e2e:spf] reading the usual roles failed: ${error.message}`);
  return data ?? [];
}

test.describe("SELLER PROFILE — a seller's usual roles", () => {
  test.afterEach(async () => {
    await reapRoles(roles);
    for (const branch of branches.splice(0)) await destroyCategoryBranch(branch);
    for (const key of questions.splice(0)) await destroyAttribute(key);
  });

  test("SPF-1 a seller keeps a usual role for a scratch group's question and reads it back; another person holds none", async () => {
    const { group, key } = await seedRoleGroup();
    const seller = await asPerson(await leaseUser());
    const other = await asPerson(await leaseUser());

    const saved = await seller.rpc("set_usual_role", {
      p_group: group,
      p_question: key,
      p_role: "owner",
    });
    expect(saved.error).toBeNull();
    expect(saved.data).toEqual({ ok: true, group, question: key, role: "owner" });

    const mine = await questionOf(seller, group);
    expect([mine.attr_key, mine.usual, mine.source]).toEqual([key, "owner", "seller"]);
    expect(mine.options.map((option) => option.value)).toEqual(["owner"]);
    const theirs = await questionOf(other, group);
    expect([theirs.attr_key, theirs.usual, theirs.source]).toEqual([key, null, null]);
    expect(await usualRows(other.userId)).toEqual([]);
  });

  test("SPF-2 a role not offered, other, an unasked question and a category that is not top-level are refused", async () => {
    const { group, leaf, key } = await seedRoleGroup();
    const seller = await asPerson(await leaseUser());
    const refusals = [
      { p_group: group, p_question: key, p_role: "broker", code: "badValue:role" },
      { p_group: group, p_question: key, p_role: "other", code: "badValue:role" },
      { p_group: group, p_question: `${key}-x`, p_role: "owner", code: "badValue:question" },
      { p_group: leaf, p_question: key, p_role: "owner", code: "badValue:group" },
    ];
    for (const { code, ...args } of refusals) {
      const answer = await seller.rpc("set_usual_role", args);
      expect(answer.error, `${args.p_question} ${args.p_role}`).toBe(code);
      expect(answer.data).toBeNull();
    }
    expect(await usualRows(seller.userId), "SPF-2: a refusal wrote a row").toEqual([]);
  });

  test("SPF-3 a member is refused the staff reader; staff read the usual role and one history row after selling as changes", async () => {
    const { group, key } = await seedRoleGroup();
    const person = await freshSeller();
    const caller = await asPerson(person);
    const saved = await caller.rpc("set_usual_role", {
      p_group: group,
      p_question: key,
      p_role: "owner",
    });
    expect(saved.error).toBeNull();

    const held = await adminClient()
      .from("profiles")
      .select("seller_type, business_name")
      .eq("user_id", person.id)
      .single();
    if (held.error || !held.data)
      throw new Error(`[e2e:spf] reading the profile failed: ${held.error?.message}`);
    const changed = await adminClient()
      .from("profiles")
      .update({ seller_type: "business", business_name: "e2e-spf trading" })
      .eq("user_id", person.id);
    expect(changed.error).toBeNull();

    const member = await asPerson(await leaseUser());
    const refused = await member.rpc("admin_seller_profile", { p_user: person.id });
    expect(refused.error).toBe("permissionDenied");
    expect(refused.data).toBeNull();

    const viewer = await scratchStaffer(roles, [["profiles", "view"]]);
    const answer = await viewer.staff.rpc("admin_seller_profile", { p_user: person.id });
    expect(answer.error).toBeNull();
    expect(answer.data).toMatchObject({
      selling_as: "business",
      business_name: "e2e-spf trading",
      usual: [{ group, attr_key: key, role: "owner", source: "seller" }],
      history: [{ seller_type: held.data.seller_type, business_name: held.data.business_name }],
    });
  });
});
