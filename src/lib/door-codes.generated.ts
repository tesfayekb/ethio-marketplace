// GENERATED from scripts/doors/manifest.txt by `bun scripts/doors/door-types.ts`; never edited
// by hand: scripts/conformance/door-words.test.ts (DW-1) fails on any drift.

/**
 * Each browser-callable function's refusal codes besides the shared gate codes
 * (door_context's), by name, its overloads joined: its own `door_refuse` codes and those of
 * every function and trigger it reaches (the manifest's codes cell). Types only.
 */
export type DoorCodeMap = {
  readonly accept_legal:
    | "adultRequired"
    | "badLanguage"
    | "emptyList"
    | "notApplicable"
    | "notInForce";
  readonly admin_accept_category_image: "acceptNoImage" | "unknownCategory";
  readonly admin_account_action:
    | "autoOff"
    | "badValue"
    | "caseNotFound"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "noVerdict"
    | "notYourListing"
    | "nothingChanged"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "permissionDenied"
    | "personOnly"
    | "reasonRequired"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore"
    | "staleAppeal"
    | "unknownDial"
    | "unknownUser";
  readonly admin_account_action_preview: "unknownUser";
  readonly admin_account_decisions: "badValue";
  readonly admin_ad_translation_jobs: never;
  readonly admin_add_category_pointer: "catchallParent" | "permissionDenied";
  readonly admin_add_legal_translation:
    | "badLanguage"
    | "badValue"
    | "factMissing"
    | "notPublished"
    | "tooLong"
    | "translationExists"
    | "unknownFact"
    | "unknownVersion";
  readonly admin_add_screening_test_items:
    | "badValue"
    | "noteRequired"
    | "noteTooLong"
    | "tooManyItems"
    | "unknownMarket";
  readonly admin_age_phrase_set: "badValue" | "nothingChanged" | "phraseNotFound";
  readonly admin_age_phrases: never;
  readonly admin_ai_decision_review:
    | "autoOff"
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "noVerdict"
    | "notYourListing"
    | "nothingChanged"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "permissionDenied"
    | "personDecided"
    | "personOnly"
    | "reasonRequired"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore"
    | "severeStays"
    | "staleAppeal"
    | "staleJob"
    | "unknownDial";
  readonly admin_ai_features: never;
  readonly admin_ai_model_prices: never;
  readonly admin_ai_provider_resume: "badValue" | "nothingChanged";
  readonly admin_ai_providers: never;
  readonly admin_ai_spend_days: "badValue";
  readonly admin_allow_listing_photo:
    | "accountDeactivated"
    | "notSignedIn"
    | "ownListing"
    | "permissionDenied"
    | "reviewGone";
  readonly admin_approve_all_entity_translations: "badLanguage" | "baseLocked" | "permissionDenied";
  readonly admin_approve_all_translations: "badLanguage" | "baseLocked" | "permissionDenied";
  readonly admin_attribute_holders: never;
  readonly admin_attribute_option_coverage: never;
  readonly admin_audit_facets: never;
  readonly admin_audit_stats: never;
  readonly admin_ban_hits: "badValue";
  readonly admin_case: "caseNotFound";
  readonly admin_case_assign:
    | "badValue"
    | "caseClosed"
    | "caseNotFound"
    | "nothingChanged"
    | "permissionDenied"
    | "unknownDial";
  readonly admin_case_confirm_address: "badValue" | "caseNotFound" | "nothingChanged";
  readonly admin_case_counts: never;
  readonly admin_case_note: "badValue" | "caseNotFound" | "unknownDial";
  readonly admin_case_reply:
    | "addressUnconfirmed"
    | "badValue"
    | "caseClosed"
    | "caseNotFound"
    | "unknownDial";
  readonly admin_case_state:
    | "badValue"
    | "caseClosed"
    | "caseNotFound"
    | "nothingChanged"
    | "unknownDial";
  readonly admin_case_take:
    | "caseClosed"
    | "caseNotFound"
    | "caseTaken"
    | "nothingChanged"
    | "unknownDial";
  readonly admin_cases: "badValue";
  readonly admin_category_word_clear: "nothingChanged";
  readonly admin_category_words: "badCursor" | "badShape" | "badValue";
  readonly admin_category_words_set: "badValue";
  readonly admin_channel_objection_set:
    | "badValue"
    | "nothingChanged"
    | "reasonRequired"
    | "unknownUser";
  readonly admin_clear_level_override: "badValue" | "overrideNotFound";
  readonly admin_commit_attribute_import:
    | "badValue"
    | "baseLocked"
    | "importRunning"
    | "permissionDenied"
    | "unknownCategory"
    | "unknownEntity";
  readonly admin_commit_category_import:
    | "alreadyActive"
    | "badValue"
    | "baseLocked"
    | "catchallParent"
    | "deleteActive"
    | "deleteHasChildren"
    | "deleteHasListings"
    | "deleteSlugMismatch"
    | "importRunning"
    | "permissionDenied"
    | "reassignRequired"
    | "reassignTargetInvalid"
    | "slugTaken"
    | "unknownCategory"
    | "unknownEntity"
    | "unknownParent"
    | "unknownPointer";
  readonly admin_commit_location_import:
    | "badCoordinates"
    | "badSlug"
    | "badValue"
    | "baseLocked"
    | "crossCountry"
    | "importRunning"
    | "levelMismatch"
    | "missingCoordinates"
    | "parentInactive"
    | "parentMissing"
    | "permissionDenied"
    | "planHasRefusals"
    | "rootMustBeCountry"
    | "unknownCountry"
    | "unknownEntity";
  readonly admin_conversation_end: "conversationNotFound" | "nothingChanged" | "reasonRequired";
  readonly admin_conversation_open: "badValue" | "conversationNotFound" | "reasonRequired";
  readonly admin_conversation_openings: "badValue";
  readonly admin_conversation_unblock:
    | "badValue"
    | "nothingChanged"
    | "permissionDenied"
    | "reasonRequired";
  readonly admin_conversations: "badValue";
  readonly admin_create_category: "catchallParent" | "permissionDenied" | "slugTaken";
  readonly admin_create_role: "badSlug" | "duplicateKey" | "nameRequired";
  readonly admin_decide_appeal:
    | "appealNotForPerson"
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "notYourListing"
    | "noteRequired"
    | "noteTooLong"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore"
    | "staleAppeal";
  readonly admin_decide_exception:
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "notHeld"
    | "notYourListing"
    | "noteRequired"
    | "noteTooLong"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore";
  readonly admin_decide_waiting:
    | "autoOff"
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "noVerdict"
    | "notWaiting"
    | "notYourListing"
    | "noteRequired"
    | "noteTooLong"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "permissionDenied"
    | "personOnly"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore"
    | "staleAppeal"
    | "staleJob"
    | "unknownDial";
  readonly admin_delete_attribute:
    | "confirmMismatch"
    | "deleteHasDependents"
    | "deleteHasLinks"
    | "unknownAttribute";
  readonly admin_delete_category:
    | "badValue"
    | "deleteActive"
    | "deleteHasChildren"
    | "deleteHasListings"
    | "deleteSlugMismatch"
    | "permissionDenied"
    | "unknownCategory";
  readonly admin_delete_language: "badLanguage" | "baseLanguage" | "languagePublished";
  readonly admin_delete_location:
    | "badCoordinates"
    | "badSlug"
    | "crossCountry"
    | "levelMismatch"
    | "locationMissing"
    | "missingCoordinates"
    | "parentInactive"
    | "parentMissing"
    | "retireInstead"
    | "rootMustBeCountry"
    | "slugMismatch";
  readonly admin_delete_role: "hasDependents" | "systemRole" | "unknownRole";
  readonly admin_desk_answer_delete: "unknownKey";
  readonly admin_desk_answer_place: "badValue" | "nothingChanged" | "unknownKey";
  readonly admin_desk_answer_set: "badValue" | "nothingChanged";
  readonly admin_desk_answers: never;
  readonly admin_desk_draft_mark:
    | "badValue"
    | "notReady"
    | "nothingChanged"
    | "permissionDenied"
    | "unknownKey";
  readonly admin_desk_drafts: "badValue";
  readonly admin_desk_note_delete: "unknownKey";
  readonly admin_desk_note_set: "badValue" | "linkNotAllowed" | "nothingChanged";
  readonly admin_desk_notes: never;
  readonly admin_desk_proposal_close: "badValue" | "nothingChanged" | "unknownKey";
  readonly admin_desk_proposals: "badValue";
  readonly admin_desk_staff: "badValue";
  readonly admin_desk_trials_add: "badValue";
  readonly admin_desk_writer: never;
  readonly admin_desk_writer_set: "badValue" | "barNotMet" | "nothingChanged";
  readonly admin_discard_legal_draft: "notDraft" | "unknownVersion";
  readonly admin_edit_listing:
    | "accountDeactivated"
    | "badShape"
    | "badValue"
    | "categoryFixed"
    | "listingNotFound"
    | "listingRemoved"
    | "notSignedIn"
    | "noteRequired"
    | "noteTooLong"
    | "nothingChanged"
    | "ownListing"
    | "permissionDenied"
    | "photoNotFound"
    | "postingHeld";
  readonly admin_edit_package_price:
    | "badAmount"
    | "badCreditCost"
    | "badValue"
    | "badWindow"
    | "overlappingWindow"
    | "permissionDenied"
    | "priceEnded"
    | "priceInUse"
    | "priceNotFound"
    | "unknownCategory"
    | "unknownCountry"
    | "unknownCurrency";
  readonly admin_end_package_price:
    | "badValue"
    | "badWindow"
    | "overlappingWindow"
    | "permissionDenied"
    | "priceEnded"
    | "priceNotFound";
  readonly admin_entity_translation_stats: never;
  readonly admin_erasure_queue: never;
  readonly admin_error_groups: "badValue";
  readonly admin_error_occurrences: "badValue";
  readonly admin_error_stats: "badValue";
  readonly admin_export_attributes: "unknownCategory";
  readonly admin_export_categories: "unknownCategory";
  readonly admin_export_legal_acceptances: "badValue" | "unknownVersion";
  readonly admin_export_locations: "unknownCountry";
  readonly admin_export_translations: "badValue";
  readonly admin_fx_hand_clear: "nothingChanged";
  readonly admin_fx_hand_set: "badValue" | "unknownCurrency";
  readonly admin_fx_rates: never;
  readonly admin_get_category_images: never;
  readonly admin_get_role: never;
  readonly admin_get_translator_scope: never;
  readonly admin_get_user: never;
  readonly admin_help_topic_set: "badValue" | "nothingChanged";
  readonly admin_help_topics: never;
  readonly admin_hold_release: "holdNotFound" | "nothingChanged" | "reasonRequired";
  readonly admin_hold_set:
    | "badValue"
    | "caseNotFound"
    | "conversationNotFound"
    | "nothingChanged"
    | "reasonRequired"
    | "unknownUser";
  readonly admin_holds: "badValue";
  readonly admin_import_translation_terms:
    | "badLanguage"
    | "badValue"
    | "baseLocked"
    | "required"
    | "termExists"
    | "tooLong"
    | "tooManyRows"
    | "unknownTerm";
  readonly admin_import_translations:
    | "badValue"
    | "baseLocked"
    | "permissionDenied"
    | "tooManyRows"
    | "unknownKey";
  readonly admin_job_health: never;
  readonly admin_job_resume: "badValue";
  readonly admin_jobs_health: never;
  readonly admin_language_delete_preview: "badLanguage";
  readonly admin_legal_documents: never;
  readonly admin_legal_settings: never;
  readonly admin_legal_version: "unknownVersion";
  readonly admin_link_attribute:
    | "alreadyLinked"
    | "badAllowedOption"
    | "badDefault"
    | "badVisibleWhen"
    | "priceBasisDuplicate"
    | "unknownAttribute"
    | "unknownCategory";
  readonly admin_list_ai_calls: "badValue";
  readonly admin_list_attribute_categories: never;
  readonly admin_list_attributes: never;
  readonly admin_list_audit: never;
  readonly admin_list_categories: never;
  readonly admin_list_category_attribute_links: never;
  readonly admin_list_category_pointers: never;
  readonly admin_list_countries: never;
  readonly admin_list_effective_category_links: never;
  readonly admin_list_entity_translations: "badValue";
  readonly admin_list_languages: never;
  readonly admin_list_listings: "badValue";
  readonly admin_list_locations: "badValue";
  readonly admin_list_monetisation: never;
  readonly admin_list_roles: never;
  readonly admin_list_roles_detailed: never;
  readonly admin_list_translation_revisions: never;
  readonly admin_list_translations: "badValue";
  readonly admin_list_users: never;
  readonly admin_listing_certifications: never;
  readonly admin_listing_detail: "listingNotFound";
  readonly admin_listing_photos: "listingNotFound";
  readonly admin_listing_report_close:
    | "badValue"
    | "nothingChanged"
    | "permissionDenied"
    | "reasonRequired";
  readonly admin_listing_reports: never;
  readonly admin_listing_reports_waiting: "badValue";
  readonly admin_machine_entity_translation:
    | "badValue"
    | "baseLocked"
    | "permissionDenied"
    | "required"
    | "unknownEntity";
  readonly admin_machine_translation: "baseLocked" | "permissionDenied" | "unknownKey";
  readonly admin_mail_stream_set: "badValue" | "nothingChanged";
  readonly admin_mail_streams: never;
  readonly admin_mark_legal_reviewed: "badValue" | "nothingToReview";
  readonly admin_mark_reading:
    | "badValue"
    | "noteRequired"
    | "noteTooLong"
    | "ownListing"
    | "unknownReading";
  readonly admin_market_feature_ready:
    | "badValue"
    | "nothingChanged"
    | "unknownCountry"
    | "unknownFeature";
  readonly admin_market_feature_set:
    | "badValue"
    | "launchRequired"
    | "notReady"
    | "nothingChanged"
    | "unknownCountry"
    | "unknownFeature";
  readonly admin_markets: never;
  readonly admin_merge_attributes:
    | "mergeAcrossDependency"
    | "mergeHasHolders"
    | "mergeNoSources"
    | "mergeTargetInSources"
    | "unknownAttribute";
  readonly admin_message_decision_reverse:
    | "autoOff"
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "messageNotFound"
    | "noVerdict"
    | "notYourListing"
    | "nothingChanged"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "permissionDenied"
    | "personDecided"
    | "personOnly"
    | "reasonRequired"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore"
    | "severeStays"
    | "staleAppeal"
    | "staleJob"
    | "unknownDial";
  readonly admin_message_decisions: "badValue";
  readonly admin_move_category_pointer: "catchallParent" | "permissionDenied" | "unknownPointer";
  readonly admin_move_listing:
    | "accountDeactivated"
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "notSignedIn"
    | "notYourListing"
    | "noteRequired"
    | "noteTooLong"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "permissionDenied"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore";
  readonly admin_move_location:
    | "badCoordinates"
    | "badSlug"
    | "cannotMoveCountry"
    | "crossCountry"
    | "levelMismatch"
    | "locationMissing"
    | "missingCoordinates"
    | "parentInactive"
    | "parentMissing"
    | "rootMustBeCountry";
  readonly admin_name_check_clear: "badValue";
  readonly admin_name_check_list: never;
  readonly admin_name_check_summary: never;
  readonly admin_notice_channel_set: "badValue" | "nothingChanged";
  readonly admin_notice_event_channel_set: "badValue" | "nothingChanged";
  readonly admin_notice_event_set: "badValue" | "notEditable" | "nothingChanged";
  readonly admin_notice_matrix: never;
  readonly admin_open_report_counts: "badSize";
  readonly admin_open_screening_market:
    | "alreadyOn"
    | "badValue"
    | "noteRequired"
    | "noteTooLong"
    | "passMarkUnsealed"
    | "superAdminOnly"
    | "unknownDial"
    | "unknownMarket";
  readonly admin_photo_changes: never;
  readonly admin_photo_link_rows: "badSize";
  readonly admin_photo_reviews: never;
  readonly admin_preview_attribute_import: "unknownCategory";
  readonly admin_preview_category_import: "unknownCategory";
  readonly admin_preview_location_import: "unknownCountry";
  readonly admin_publish_legal_version:
    | "badValue"
    | "bothLanguages"
    | "changelogRequired"
    | "factMissing"
    | "labelRequired"
    | "notDraft"
    | "noticeTooShort"
    | "unknownFact"
    | "unknownVersion";
  readonly admin_reactivate_category: "alreadyActive" | "permissionDenied" | "unknownCategory";
  readonly admin_record_ai_credit: "badValue";
  readonly admin_remove_category_pointer: "permissionDenied" | "unknownPointer";
  readonly admin_reorder_categories: "permissionDenied";
  readonly admin_reorder_locations:
    | "badCoordinates"
    | "badSlug"
    | "crossCountry"
    | "levelMismatch"
    | "missingCoordinates"
    | "notAChild"
    | "orderCountriesInProfile"
    | "parentInactive"
    | "parentMissing"
    | "rootMustBeCountry";
  readonly admin_retire_category:
    | "permissionDenied"
    | "reassignRequired"
    | "reassignTargetInvalid"
    | "unknownCategory";
  readonly admin_reveal_listing_contact: "badValue" | "listingNotFound";
  readonly admin_review_listing:
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "notYourListing"
    | "noteRequired"
    | "noteTooLong"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore";
  readonly admin_review_photo_change: "changeGone" | "notSignedIn" | "permissionDenied";
  readonly admin_save_entity_translation:
    | "badValue"
    | "baseLocked"
    | "permissionDenied"
    | "unknownEntity";
  readonly admin_save_legal_draft:
    | "badLanguage"
    | "badValue"
    | "labelRequired"
    | "labelTaken"
    | "tooLong";
  readonly admin_save_level_override:
    | "badDays"
    | "badPhotos"
    | "badValue"
    | "emptyOverride"
    | "notMainCategory"
    | "unknownCountry"
    | "unknownLevel"
    | "unknownPlacement";
  readonly admin_save_listing_package:
    | "badCaps"
    | "badDays"
    | "badKey"
    | "badName"
    | "badPhotos"
    | "capsOnLevel"
    | "kindChange"
    | "perksOnReach"
    | "unknownKind"
    | "unknownPlacement";
  readonly admin_save_market_settings:
    | "badFreeAds"
    | "badLaunch"
    | "badValue"
    | "launchRequired"
    | "unknownCountry"
    | "unknownReach";
  readonly admin_save_package_price:
    | "badAmount"
    | "badCreditCost"
    | "badValue"
    | "badWindow"
    | "overlappingWindow"
    | "unknownCategory"
    | "unknownCountry"
    | "unknownCurrency"
    | "unknownPackage";
  readonly admin_save_translation: "baseLocked" | "permissionDenied" | "unknownKey";
  readonly admin_screening_dials: never;
  readonly admin_screening_exceptions: "badValue" | "unknownDial";
  readonly admin_screening_facts: "listingNotFound";
  readonly admin_screening_log: "badValue";
  readonly admin_screening_notices: "badValue" | "notSignedIn";
  readonly admin_screening_overview: "unknownDial";
  readonly admin_screening_policy: never;
  readonly admin_screening_queue: "badValue";
  readonly admin_screening_readings: "badValue";
  readonly admin_screening_tests: never;
  readonly admin_screening_words: never;
  readonly admin_seal_screening_dial:
    | "alreadySealed"
    | "badValue"
    | "noteRequired"
    | "noteTooLong"
    | "switchByItsDoors"
    | "unknownDial";
  readonly admin_seal_screening_test_set:
    | "badValue"
    | "emptySet"
    | "noDraft"
    | "noteRequired"
    | "noteTooLong"
    | "unknownMarket";
  readonly admin_search_fold_clear: "nothingChanged";
  readonly admin_search_fold_set: "badValue" | "foldChain" | "nothingChanged";
  readonly admin_search_languages: never;
  readonly admin_search_name_clear: "nothingChanged";
  readonly admin_search_name_set: "badValue" | "oneWord" | "pairExists" | "sameWord";
  readonly admin_search_number_set: "badValue" | "nothingChanged" | "numbersCross";
  readonly admin_search_prepare: "languageNotReady" | "nothingChanged";
  readonly admin_search_rules: never;
  readonly admin_seller_profile: "badValue";
  readonly admin_set_account_status:
    | "autoOff"
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "noVerdict"
    | "notYourListing"
    | "nothingChanged"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "permissionDenied"
    | "personOnly"
    | "required"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore"
    | "staleAppeal"
    | "unknownUser";
  readonly admin_set_ai_day_budget: "badValue" | "unknownFeature";
  readonly admin_set_ai_feature: "badValue" | "overBudget" | "unknownFeature";
  readonly admin_set_ai_model_price: "badValue";
  readonly admin_set_ai_provider: "badValue";
  readonly admin_set_attribute_link_order: "orderMismatch";
  readonly admin_set_card_attributes: "cardLimit" | "rankInherited" | "unknownLink";
  readonly admin_set_category_images: "unknownCategory";
  readonly admin_set_category_markets: "badValue" | "permissionDenied" | "unknownCategory";
  readonly admin_set_category_window: "badValue" | "permissionDenied" | "unknownCategory";
  readonly admin_set_country_active:
    | "badCoordinates"
    | "badCountryCode"
    | "badSlug"
    | "crossCountry"
    | "levelMismatch"
    | "missingCoordinates"
    | "parentInactive"
    | "parentMissing"
    | "rootMustBeCountry"
    | "scopedRolesExist"
    | "unknownCountry";
  readonly admin_set_country_root_order:
    | "badCountryCode"
    | "badValue"
    | "duplicateCategory"
    | "notARoot"
    | "unknownCountry";
  readonly admin_set_entity_translation_status:
    | "badValue"
    | "permissionDenied"
    | "unknownTranslation";
  readonly admin_set_fact_attributes: "factLimit" | "unknownLink";
  readonly admin_set_key_context: "tooLong" | "unknownKey";
  readonly admin_set_language_ai_approval:
    | "badLanguage"
    | "badValue"
    | "baseLocked"
    | "testNotPassed";
  readonly admin_set_language_flags:
    | "badLanguage"
    | "catalogEmpty"
    | "notFullyApproved"
    | "pseudoLanguage";
  readonly admin_set_language_order: "badLanguage" | "emptyList";
  readonly admin_set_legal_settings: "badValue";
  readonly admin_set_listing_policy: "badValue";
  readonly admin_set_listing_tier:
    | "badDays"
    | "badValue"
    | "listingNotFound"
    | "listingRemoved"
    | "noteRequired"
    | "noteTooLong"
    | "nothingChanged"
    | "ownListing";
  readonly admin_set_location_active:
    | "badCoordinates"
    | "badSlug"
    | "crossCountry"
    | "levelMismatch"
    | "locationMissing"
    | "missingCoordinates"
    | "parentInactive"
    | "parentMissing"
    | "rootMustBeCountry";
  readonly admin_set_market: "badCountryCode" | "badValue" | "unknownCountry";
  readonly admin_set_pause: "badValue";
  readonly admin_set_primary_pointer: "parentInactive" | "unknownPointer";
  readonly admin_set_role_permission:
    | "corePermission"
    | "permissionReserved"
    | "systemRole"
    | "unknownPermission"
    | "unknownRole";
  readonly admin_set_screening_dial:
    | "badValue"
    | "dialUnsealed"
    | "noteRequired"
    | "noteTooLong"
    | "switchByItsDoors"
    | "unknownDial"
    | "unknownMarket";
  readonly admin_set_screening_meaning: "badValue" | "noteRequired" | "noteTooLong" | "unknownCode";
  readonly admin_set_screening_names:
    | "badValue"
    | "noteRequired"
    | "noteTooLong"
    | "unknownCode"
    | "unknownMarket";
  readonly admin_set_screening_policy:
    | "badValue"
    | "noteRequired"
    | "noteTooLong"
    | "providerBlockIsSevere"
    | "severeCodeRequired"
    | "unknownMarket";
  readonly admin_set_screening_word:
    | "badValue"
    | "noteRequired"
    | "noteTooLong"
    | "nothingChanged"
    | "unknownMarket"
    | "unknownWord";
  readonly admin_set_translation_status:
    | "badValue"
    | "permissionDenied"
    | "translationFlagged"
    | "unknownTranslation";
  readonly admin_set_translation_style: "badLanguage" | "baseLocked" | "tooLong";
  readonly admin_set_translation_term:
    | "badLanguage"
    | "badValue"
    | "baseLocked"
    | "required"
    | "termExists"
    | "tooLong"
    | "tooManyRows"
    | "unknownTerm";
  readonly admin_set_translator_languages: "badLanguage" | "unknownUser";
  readonly admin_site_channel_posts: "badValue" | "channelNotFound";
  readonly admin_site_channel_set:
    | "badName"
    | "badValue"
    | "channelNotChecked"
    | "channelNotFound"
    | "nothingChanged";
  readonly admin_site_channels: never;
  readonly admin_standing_case: "caseNotFound" | "unknownDial";
  readonly admin_standing_cases: "badValue";
  readonly admin_standing_decide:
    | "autoOff"
    | "badValue"
    | "caseClosed"
    | "caseNotFound"
    | "enforcementOnly"
    | "evidenceRequired"
    | "illegalTransition"
    | "listingNotFound"
    | "messageNotFound"
    | "noVerdict"
    | "notYourListing"
    | "nothingChanged"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "permissionDenied"
    | "personOnly"
    | "reasonRequired"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore"
    | "staleAppeal"
    | "staleJob"
    | "unknownDial"
    | "unknownUser";
  readonly admin_start_screening_test:
    | "badValue"
    | "featureOff"
    | "noActiveSet"
    | "noteRequired"
    | "noteTooLong"
    | "passMarkUnsealed"
    | "runOpen"
    | "unknownMarket";
  readonly admin_start_translation_test: "badLanguage" | "baseLocked" | "sampleTooSmall";
  readonly admin_stop_screening: "badValue" | "noteRequired" | "noteTooLong";
  readonly admin_sync_ui_keys: "badValue";
  readonly admin_translation_kit: "badLanguage";
  readonly admin_translation_pipeline_kit:
    | "badLanguage"
    | "badValue"
    | "baseLocked"
    | "permissionDenied";
  readonly admin_translation_stats: never;
  readonly admin_undo_attribute_import: "badValue" | "required" | "unknownBatch";
  readonly admin_undo_category_import:
    | "alreadyActive"
    | "badValue"
    | "baseLocked"
    | "catchallParent"
    | "deleteActive"
    | "deleteHasChildren"
    | "deleteHasListings"
    | "deleteSlugMismatch"
    | "permissionDenied"
    | "reassignRequired"
    | "reassignTargetInvalid"
    | "slugTaken"
    | "unknownBatch"
    | "unknownCategory"
    | "unknownEntity"
    | "unknownPointer";
  readonly admin_undo_import: "permissionDenied" | "required" | "unknownBatch";
  readonly admin_undo_listing_edit:
    | "accountDeactivated"
    | "badShape"
    | "badValue"
    | "categoryFixed"
    | "listingChanged"
    | "listingNotFound"
    | "listingRemoved"
    | "notSignedIn"
    | "noteRequired"
    | "noteTooLong"
    | "nothingChanged"
    | "nothingToUndo"
    | "ownListing"
    | "permissionDenied"
    | "photoNotFound"
    | "photoRemovalFinal"
    | "postingHeld";
  readonly admin_undo_location_import:
    | "badCoordinates"
    | "badSlug"
    | "badValue"
    | "batchAlreadyUndone"
    | "crossCountry"
    | "levelMismatch"
    | "missingCoordinates"
    | "parentInactive"
    | "parentMissing"
    | "permissionDenied"
    | "rootMustBeCountry"
    | "undoBlocked"
    | "unknownBatch";
  readonly admin_unlink_attribute: "unknownLink" | "unlinkHasDependents";
  readonly admin_update_attribute_link:
    | "badAllowedOption"
    | "badClearCell"
    | "badDefault"
    | "badValue"
    | "badVisibleWhen"
    | "unknownAttribute"
    | "unknownLink";
  readonly admin_update_category: "permissionDenied" | "unknownCategory";
  readonly admin_update_profile:
    | "aliasReserved"
    | "aliasShape"
    | "aliasTaken"
    | "nameRequired"
    | "unknownCountry"
    | "unknownUser";
  readonly admin_update_role: "systemRole" | "unknownRole";
  readonly admin_upsert_attribute:
    | "allowedTargetCircular"
    | "allowedTargetNotColinked"
    | "allowedTargetNotSelect"
    | "allowedUnknownValue"
    | "badCell"
    | "badOption"
    | "badValue"
    | "boundsTargetNotColinked"
    | "boundsTargetNotNumber"
    | "dependsCycle"
    | "dependsNotSelect"
    | "dependsSelf"
    | "dependsUnknown"
    | "duplicateKey"
    | "parentNotInParent"
    | "parentWithoutDepends"
    | "required"
    | "unknownAttribute";
  readonly admin_upsert_country:
    | "badCoordinates"
    | "badCountryCode"
    | "badCurrency"
    | "badSlug"
    | "badUnitSystem"
    | "crossCountry"
    | "levelMismatch"
    | "missingCoordinates"
    | "nameRequired"
    | "parentInactive"
    | "parentMissing"
    | "rootMustBeCountry";
  readonly admin_upsert_language: "badValue" | "nameRequired";
  readonly admin_upsert_location:
    | "badCoordinates"
    | "badLevel"
    | "badSlug"
    | "crossCountry"
    | "isoOnRegionsOnly"
    | "levelMismatch"
    | "locationMissing"
    | "missingCoordinates"
    | "nameRequired"
    | "parentInactive"
    | "parentMissing"
    | "rootMustBeCountry"
    | "unknownCountry"
    | "useMoveDoor";
  readonly admin_user_activity: never;
  readonly admin_user_legal_history: "unknownUser";
  readonly admin_warned_listings: "badSize";
  readonly appeal_listing: "badValue" | "linkNotAllowed" | "notYourListing" | "unknownDial";
  readonly appeal_strike:
    | "alreadyAppealed"
    | "appealWindowClosed"
    | "badValue"
    | "linkNotAllowed"
    | "notRefused"
    | "notSignedIn"
    | "personDecided"
    | "severeNoAppeal"
    | "unknownDial";
  readonly appeal_to_person: "badValue" | "notYourAppeal" | "unknownDial";
  readonly assign_role:
    | "badCountryCode"
    | "badValue"
    | "roleReserved"
    | "unknownRole"
    | "unknownUser";
  readonly base_languages: never;
  readonly begin_impersonation:
    | "badLength"
    | "impersonateSelf"
    | "impersonateSuperAdmin"
    | "sessionActive"
    | "unknownUser";
  readonly case_open: "badValue" | "linkNotAllowed" | "notSignedIn" | "unknownDial";
  readonly case_reply:
    | "badValue"
    | "caseNotFound"
    | "linkNotAllowed"
    | "notSignedIn"
    | "unknownDial";
  readonly case_seen: "badValue" | "caseNotFound" | "notSignedIn" | "unknownDial";
  readonly category_compares: never;
  readonly category_examples_view: never;
  readonly category_market_view: never;
  readonly change_home_country: never;
  readonly check_seller_alias: never;
  readonly clear_seller_place: never;
  readonly conversation_archive:
    | "badValue"
    | "conversationNotFound"
    | "notSignedIn"
    | "nothingChanged";
  readonly conversation_assign:
    | "conversationNotFound"
    | "memberNotFound"
    | "notSignedIn"
    | "nothingChanged"
    | "permissionDenied"
    | "shopNotFound"
    | "twoStepRequired"
    | "unknownDial";
  readonly conversation_block:
    | "badValue"
    | "conversationNotFound"
    | "notSignedIn"
    | "nothingChanged";
  readonly conversation_end: "badValue" | "conversationNotFound" | "notSignedIn" | "nothingChanged";
  readonly conversation_messages:
    | "badValue"
    | "conversationNotFound"
    | "notSignedIn"
    | "unknownDial";
  readonly conversation_report:
    | "badValue"
    | "conversationNotFound"
    | "linkNotAllowed"
    | "notSignedIn"
    | "nothingChanged"
    | "reasonUnavailable"
    | "reportingPaused";
  readonly conversation_seen: "badValue" | "conversationNotFound" | "notSignedIn";
  readonly copy_my_listing:
    | "listingNotFound"
    | "notCopied"
    | "notYourListing"
    | "postingHeld"
    | "residencyUnknown"
    | "unknownDial";
  readonly edit_my_listing:
    | "badShape"
    | "contactInNote"
    | "directionsTooLong"
    | "draftNotEdited"
    | "inReview"
    | "listingNotEditable"
    | "listingNotFound"
    | "notEditable"
    | "notYourListing"
    | "nothingChanged"
    | "paused"
    | "postingHeld"
    | "renewFirst"
    | "streetTooLong"
    | "unknownDial";
  readonly end_impersonation: "noActiveSession";
  readonly feed_page: "badCursor" | "badShape" | "badSize" | "unknownCategory" | "unknownPlace";
  readonly find_filters: "unknownCategory";
  readonly fx_table: never;
  readonly get_active_impersonation: never;
  readonly get_attribute_options: "attributeNotFound";
  readonly get_attribute_options_version_read: never;
  readonly get_category_tree_version: never;
  readonly get_entity_bundle: never;
  readonly get_location_tree: never;
  readonly get_location_tree_version: never;
  readonly get_my_permissions: never;
  readonly get_my_translator_languages: never;
  readonly get_open_countries: never;
  readonly get_posting_schema:
    | "categoryInactive"
    | "categoryNotFound"
    | "categoryNotInMarket"
    | "categoryNotPostable";
  readonly get_ui_bundle_parts: never;
  readonly get_ui_bundle_version: never;
  readonly has_password: never;
  readonly has_permission: never;
  readonly help_answers: "badValue";
  readonly help_page: "badValue";
  readonly impersonated_get_profile: "noActiveSession";
  readonly impersonated_list_listings: "noActiveSession";
  readonly join_code_make: "acceptanceRequired" | "noPublicName" | "notSignedIn" | "unknownDial";
  readonly legal_in_force: "notSignedIn";
  readonly legal_review_overdue: never;
  readonly legal_scheduled: "notSignedIn";
  readonly listing_contact_refusals_read: never;
  readonly listing_counts: "notSignedIn" | "notYourListing";
  readonly listing_history: "notSignedIn" | "notYourListing";
  readonly listing_is_public: never;
  readonly listing_messaging: never;
  readonly listing_question_answer:
    | "acceptanceRequired"
    | "accountDeactivated"
    | "badValue"
    | "blocked"
    | "conversationEnded"
    | "frozen"
    | "linkNotAllowed"
    | "listingNotAvailable"
    | "messagingClosed"
    | "messagingLimited"
    | "noPublicName"
    | "notSignedIn"
    | "notYourListing"
    | "nothingChanged"
    | "paused"
    | "rateLimited"
    | "shopClosed";
  readonly listing_question_ask:
    | "acceptanceRequired"
    | "accountDeactivated"
    | "badValue"
    | "blocked"
    | "conversationEnded"
    | "frozen"
    | "linkNotAllowed"
    | "listingNotAvailable"
    | "messagingClosed"
    | "messagingLimited"
    | "noPublicName"
    | "notSignedIn"
    | "ownListing"
    | "paused"
    | "shopClosed"
    | "unknownDial";
  readonly listing_questions: "badValue";
  readonly listing_still_available: "notYourListing";
  readonly listing_viewer_state: never;
  readonly mark_sold: "illegalTransition" | "notYourListing";
  readonly minor_appeal_open:
    | "alreadyAppealed"
    | "appealWindowClosed"
    | "badValue"
    | "linkNotAllowed"
    | "notRefused"
    | "notSignedIn"
    | "unknownDial";
  readonly move_listing_photo: "badValue" | "notYourListing" | "photoGone";
  readonly my_account_appeal:
    | "alreadyAppealed"
    | "badValue"
    | "linkNotAllowed"
    | "notAppealable"
    | "unknownDial";
  readonly my_account_state: never;
  readonly my_case: "badValue" | "caseNotFound" | "notSignedIn";
  readonly my_cases: "badValue" | "notSignedIn";
  readonly my_conversations: "badValue" | "notSignedIn";
  readonly my_last_listing_private: "notSignedIn";
  readonly my_legal_history: "notSignedIn";
  readonly my_legal_status: "notSignedIn";
  readonly my_legal_version: "notSignedIn" | "notYours";
  readonly my_listing: "notSignedIn" | "notYourListing";
  readonly my_listing_certification: "notSignedIn" | "notYourListing";
  readonly my_listing_private: "notSignedIn" | "notYourListing";
  readonly my_listing_questions: "badValue" | "notSignedIn";
  readonly my_listing_result: "badValue" | "notSignedIn" | "notYourListing" | "unknownDial";
  readonly my_listings: "badValue" | "notSignedIn";
  readonly my_messaging_pref_set: "badValue" | "notSignedIn";
  readonly my_messaging_prefs: "notSignedIn";
  readonly my_notice_pref_set: "badValue" | "notEditable" | "notSignedIn";
  readonly my_notice_prefs: "notSignedIn";
  readonly my_notices: "badValue" | "notSignedIn";
  readonly my_notices_seen: "badValue" | "notSignedIn";
  readonly my_notices_unseen: "notSignedIn";
  readonly my_panel_notices: "badValue" | "notSignedIn";
  readonly my_panel_seen: "badValue" | "notSignedIn";
  readonly my_permission_answer: never;
  readonly my_recent_categories: "notSignedIn";
  readonly my_saved_listings: "badShape" | "badSize" | "badValue" | "notSignedIn";
  readonly my_saved_searches: never;
  readonly my_seller_line: "notSignedIn";
  readonly my_seller_place: "notSignedIn";
  readonly my_seller_profile: "notSignedIn";
  readonly my_seller_tools: "notSignedIn";
  readonly my_shops: "notSignedIn" | "unknownDial";
  readonly my_standing: "notSignedIn" | "unknownDial";
  readonly my_telegram: "notSignedIn";
  readonly my_unseen: "notSignedIn";
  readonly my_viewing_location: "notSignedIn";
  readonly pause_state: never;
  readonly price_unit_labels: never;
  readonly promote_options: "listingNotFound" | "listingNotPlaced" | "marketNotSet";
  readonly public_listing: never;
  readonly publish_listing:
    | "illegalTransition"
    | "listingNotPlaced"
    | "notYourListing"
    | "paused"
    | "postingHeld"
    | "tooManyTries"
    | "unknownDial";
  readonly remove_listing_photo: "notYourListing" | "photoGone";
  readonly remove_own_password: "lastSignInMethod";
  readonly renew_listing: "notYourListing" | "paused" | "postingHeld" | "unknownDial";
  readonly report_listing:
    | "alreadyReported"
    | "badReason"
    | "badValue"
    | "linkNotAllowed"
    | "listingNotAvailable"
    | "noteTooLong"
    | "ownListing"
    | "reasonUnavailable"
    | "reportingPaused"
    | "unknownDial";
  readonly resume_listing:
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "notPaused"
    | "notYourListing"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore";
  readonly reveal_listing_contact:
    | "acceptanceRequired"
    | "contactHeld"
    | "listingNotAvailable"
    | "paused"
    | "unknownDial";
  readonly revoke_role: "badValue" | "roleReserved" | "unknownRole";
  readonly save_listing: "listingNotAvailable" | "ownListing" | "savedLimit";
  readonly save_listing_note: "notSaved" | "tooLong";
  readonly save_posting_identity: never;
  readonly save_search:
    | "badFilterValue"
    | "badFind"
    | "nameRequired"
    | "noRate"
    | "nothingAsked"
    | "searchLimit"
    | "tooLong"
    | "tooManyFilters"
    | "unknownCategory"
    | "unknownCurrency"
    | "unknownFilter"
    | "unknownPlace";
  readonly save_seller_place: "notYourListing";
  readonly saved_reply_delete: "badValue" | "notSignedIn" | "nothingChanged";
  readonly saved_reply_set:
    | "badValue"
    | "linkNotAllowed"
    | "notSignedIn"
    | "savedReplyLimit"
    | "unknownDial";
  readonly saved_search_delete: "notYours";
  readonly saved_search_opened: "notYours";
  readonly saved_search_set: "alertLimit" | "nameRequired" | "notYours" | "tooLong";
  readonly saved_state: "badSize";
  readonly screening_reasons: never;
  readonly seller_away_set:
    | "acceptanceRequired"
    | "badValue"
    | "linkNotAllowed"
    | "notSignedIn"
    | "nothingChanged"
    | "unknownDial";
  readonly seller_feed_page: "badCursor" | "badShape" | "badSize" | "unknownSeller";
  readonly seller_reply_speed: "unknownDial";
  readonly set_cover_photo: "notYourListing" | "photoGone";
  readonly set_listing_level:
    | "badValue"
    | "creditsNotAvailable"
    | "enforcementOnly"
    | "illegalTransition"
    | "levelNotAvailable"
    | "listingNotFound"
    | "listingNotPlaced"
    | "lowerLevel"
    | "notLive"
    | "notOffered"
    | "notYourListing"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "reviewerOnly"
    | "sameLevel"
    | "seasonEnded"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore"
    | "unknownLevel";
  readonly set_listing_photos_soon: "notYourListing" | "photosSoonNotEditable";
  readonly set_listing_pin:
    | "badLatitude"
    | "badLongitude"
    | "badPrecision"
    | "badZoom"
    | "contactInNote"
    | "directionsTooLong"
    | "notEditable"
    | "notYourListing"
    | "pinNotEditable"
    | "postingHeld"
    | "streetTooLong"
    | "unknownDial";
  readonly set_listing_reach:
    | "badValue"
    | "creditsNotAvailable"
    | "includedReach"
    | "listingNotPlaced"
    | "lowerReach"
    | "notLive"
    | "notOffered"
    | "notYourListing"
    | "sameReach"
    | "unknownReach";
  readonly set_listing_reserved: "badValue" | "notLive" | "notYourListing";
  readonly set_usual_role: "badValue" | "notSignedIn" | "nothingChanged";
  readonly shop_activity:
    | "badValue"
    | "notSignedIn"
    | "permissionDenied"
    | "shopNotFound"
    | "twoStepRequired"
    | "unknownDial";
  readonly shop_conversations:
    | "badValue"
    | "notSignedIn"
    | "permissionDenied"
    | "shopNotFound"
    | "twoStepRequired"
    | "unknownDial";
  readonly shop_leave:
    | "memberNotFound"
    | "notSignedIn"
    | "ownerStays"
    | "permissionDenied"
    | "shopNotFound"
    | "twoStepRequired"
    | "unknownDial";
  readonly shop_member_add:
    | "acceptanceRequired"
    | "badValue"
    | "codeUnknown"
    | "membersFull"
    | "notSignedIn"
    | "nothingChanged"
    | "permissionDenied"
    | "shopNotFound"
    | "twoStepRequired"
    | "unknownDial";
  readonly shop_member_preview:
    | "codeUnknown"
    | "notSignedIn"
    | "permissionDenied"
    | "shopNotFound"
    | "twoStepRequired"
    | "unknownDial";
  readonly shop_member_remove:
    | "memberNotFound"
    | "notSignedIn"
    | "ownerStays"
    | "permissionDenied"
    | "shopNotFound"
    | "twoStepRequired"
    | "unknownDial";
  readonly shop_member_role_set:
    | "badValue"
    | "memberNotFound"
    | "notSignedIn"
    | "nothingChanged"
    | "ownerStays"
    | "permissionDenied"
    | "shopNotFound"
    | "twoStepRequired"
    | "unknownDial";
  readonly shop_members:
    | "notSignedIn"
    | "permissionDenied"
    | "shopNotFound"
    | "twoStepRequired"
    | "unknownDial";
  readonly shop_open:
    | "acceptanceRequired"
    | "featureOff"
    | "noPublicName"
    | "notSignedIn"
    | "shopExists"
    | "unknownDial";
  readonly shop_state_set:
    | "badValue"
    | "notSignedIn"
    | "nothingChanged"
    | "permissionDenied"
    | "shopNotFound"
    | "shopSuspended"
    | "twoStepRequired"
    | "unknownDial";
  readonly sold_cutoff: never;
  readonly sold_visible_days: never;
  readonly submit_listing:
    | "badValue"
    | "listingNotFound"
    | "notADraft"
    | "notYourListing"
    | "postingHeld"
    | "unknownDial";
  readonly suggest_seller_aliases: never;
  readonly telegram_link_start: "notOpen" | "notSignedIn" | "unknownDial";
  readonly telegram_unlink: "notSignedIn";
  readonly transition_listing:
    | "badValue"
    | "enforcementOnly"
    | "illegalTransition"
    | "listingNotFound"
    | "notYourListing"
    | "ownListing"
    | "ownerDeleted"
    | "ownerOnly"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore";
  readonly translation_scope_ok_read: never;
  readonly unsave_listing: "listingNotAvailable";
  readonly user_set_preferred_language: "languageNotPublished" | "noProfile";
  readonly user_set_viewing_location: "noProfile" | "placeNotOpen";
};
