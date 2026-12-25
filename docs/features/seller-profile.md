# The seller's usual roles and "selling as" history (cursor-stage2-scr)

The database half. No screen reads these doors yet.

## Role questions

A role question is a catalogue attribute whose key `seller_role_key` accepts (`listed_by` or
`provider_type`, with or without a `-suffix`). That function is the one definition. A category's role
questions are those among its effective attribute links. A group is a top-level category
(`category_group`).

## The usual role

`seller_usual_roles` keeps one answer per person, group and role question.

- **Kept at the first publication.** When a listing's `published_first_at` is first set, a trigger stores
  each role answer of the ad as `first_ad`. A stored answer is never overwritten by it, and a written-in
  Other is never kept.
- **Set by the seller.** `set_usual_role(group, question, role)` replaces the answer with `seller`; a null
  role removes it. The role must be an active option that a link of the group allows, never `other`.
- **Read.** `my_seller_profile()` for the caller; `admin_seller_profile(user)` (`profiles:view`) for staff.

## Selling as

`seller_kind_history` keeps the `seller_type` and `business_name` that ended, written by a trigger on
`profiles`. Only `admin_seller_profile` reads it (the newest 20 rows).

Neither table has a browser grant. Proofs: the migration
`supabase/migrations/20261225024000_767bd9e0-1251-49f4-ac77-cfbcb0c2ee9c.sql`, and for the role questions'
links (`seller_role_links` reads only the categories a role question is linked to and those under them,
INC-1958) `supabase/migrations/20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql`.
