# Stitch screen map and implementation slices

The `sporteefied/` directory is a visual reference set, not runtime UI or a source of production data. The HTML screens contain illustrative stories, scores, member counts, publishers, dates, and profile names. Those examples are not treated as verified records. No external sports or news provider is enabled while rights remain unverified.

## First implementation slice

| Platform | Stitch reference                         | App route                                         | Current treatment                                                                                                   |
| -------- | ---------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Web      | `w_01_home`                              | `/`                                               | Dark editorial home composition; live, news, fixtures, and community areas show honest unavailable/not-open states. |
| Web      | `w_02_news_listing_news`                 | `/news`                                           | Newsroom shell and disabled filters; publisher content stays empty behind the source-rights gate.                   |
| Web      | `w_04_live_hub_live`                     | `/live`                                           | Event-view navigation and sport filters; no unverified events or timestamps.                                        |
| Web      | `w_05_scores_scores`                     | `/scores`                                         | Shared event board with scores view; explicit no-provider state.                                                    |
| Web      | `w_06_fixtures_fixtures`                 | `/fixtures`                                       | Shared event board with upcoming fixtures view; no schedule is fabricated.                                          |
| Web      | `w_07_event_detail_events_id`            | `/events/[id]`                                    | Event detail shell with unavailable timeline, stats, and lineup states.                                             |
| Web      | `w_08_sports_directory_sports`           | `/sports`                                         | Searchable active directory, backed by the BFF's clearly labeled sample catalog when no API is configured.          |
| Web      | `w_09_sport_detail_sports_slug`          | `/sports/[slug]`                                  | Sport overview with explicit empty states for coverage and events.                                                  |
| Web      | `w_16_communities_directory_communities` | `/communities`                                    | Directory status only; no invented communities, members, feeds, or join actions.                                    |
| Web      | `w_19_global_search_search`              | `/search`                                         | Search works for current sports catalog only; news and community categories are marked unavailable.                 |
| Web      | `w_23`–`w_26` auth screens               | `/auth`, `/auth/reset-password`, `/auth/callback` | Existing P1 auth flow remains in place; hosted auth configuration is still unverified.                              |
| Android  | `a_06_android_home`                      | `/`                                               | Mobile home composition with explicit data/rights states and links to the available screens.                        |
| Android  | `a_07_android_live`                      | `/live`                                           | Event view tabs and sport filters with a no-provider state.                                                         |
| Android  | `a_08_android_event_detail`              | `/events/[id]`                                    | Event detail shell with explicit timeline, stats, and lineup unavailable states.                                    |
| Android  | `a_09_android_news_list`                 | `/news`                                           | Newsroom status screen; no illustrative publisher stories are shown.                                                |
| Android  | `a_11_android_discover`                  | `/sports`                                         | Searchable sports directory; sample fallback is labeled.                                                            |
| Android  | `a_12_android_sport_detail`              | `/sports/[slug]`                                  | Sport overview with unavailable coverage/schedule states.                                                           |
| Android  | `a_16_android_communities`               | `/communities`                                    | Community opening status; no fictitious member counts or community names.                                           |
| Android  | `a_20_android_search`                    | `/search`                                         | Search covers the sports catalog only.                                                                              |
| Android  | `a_03`–`a_05` auth screens               | `/auth`, `/auth/reset-password`                   | Existing P1 auth routes; no phone/SMS sign-in.                                                                      |

## Remaining web references

| Reference                                           | Intended route                   | Status / dependency                                                                                   |
| --------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `w_03_article_detail_news_slug`                     | `/news/[slug]`                   | Pending verified or first-party editorial content and attribution model.                              |
| `w_10_competitions_competitions`                    | `/competitions`                  | Future directory slice.                                                                               |
| `w_11_competition_detail_competitions_id`           | `/competitions/[id]`             | Future slice; requires competition catalog.                                                           |
| `w_12_teams_teams`                                  | `/teams`                         | Future directory slice.                                                                               |
| `w_13_team_detail_teams_id`                         | `/teams/[id]`                    | Future slice; requires team catalog.                                                                  |
| `w_14_players_players`                              | `/players`                       | Future directory slice.                                                                               |
| `w_15_player_detail_players_id`                     | `/players/[id]`                  | Future slice; requires player catalog.                                                                |
| `w_17_community_feed_communities_slug`              | `/communities/[slug]`            | Blocked until community rules, moderation, and publishing controls are ready.                         |
| `w_18_post_detail_communities_slug_posts_id`        | `/communities/[slug]/posts/[id]` | Blocked with community feeds.                                                                         |
| `w_20_videos_videos`                                | `/videos`                        | Pending rights review for any media source.                                                           |
| `w_21_notifications_notifications`                  | `/notifications`                 | Future account feature.                                                                               |
| `w_22_saved_saved`                                  | `/saved`                         | Future account feature.                                                                               |
| `w_27_onboarding_onboarding`                        | `/onboarding`                    | Optional-account onboarding; future slice.                                                            |
| `w_28_public_profile_profile_handle`                | `/profile/[handle]`              | Future account/privacy slice.                                                                         |
| `w_29_settings_settings`                            | `/settings`                      | Future account settings.                                                                              |
| `w_30_notification_settings_settings_notifications` | `/settings/notifications`        | Future account settings.                                                                              |
| `w_31_privacy_data_settings_privacy`                | `/settings/privacy`              | Future account/privacy slice.                                                                         |
| `w_32_admin_dashboard_admin`                        | `/admin`                         | Future role-protected admin slice.                                                                    |
| `w_33_admin_articles_admin_articles`                | `/admin/articles`                | Future role-protected editorial tools.                                                                |
| `w_34_article_editor_admin_articles_id`             | `/admin/articles/[id]`           | Future role-protected editorial tools.                                                                |
| `w_35_admin_media_admin_media`                      | `/admin/media`                   | Future role-protected media/rights tools.                                                             |
| `w_36_admin_sports_admin_sports`                    | `/admin/sports`                  | Future role-protected catalog management.                                                             |
| `w_37_providers_rights_gate_admin_providers`        | `/admin/providers`               | Future role-protected rights registry; provider activation remains blocked until rights are verified. |
| `w_38_admin_ingestion_admin_ingestion`              | `/admin/ingestion`               | Future role-protected ingestion tools.                                                                |
| `w_39_moderation_queue_admin_moderation`            | `/admin/moderation`              | Future moderation operations.                                                                         |
| `w_40_admin_users_admin_users`                      | `/admin/users`                   | Future role-protected user management.                                                                |
| `w_41_admin_audit_log_admin_audit`                  | `/admin/audit`                   | Future role-protected audit view.                                                                     |
| `w_42_admin_settings_admin_settings`                | `/admin/settings`                | Future role-protected configuration.                                                                  |
| `w_43_about_about`                                  | `/about`                         | Future static information page.                                                                       |
| `w_44_contact_contact`                              | `/contact`                       | Future static/contact page.                                                                           |
| `w_45_terms_of_service_terms`                       | `/terms`                         | Legal review required before publication.                                                             |
| `w_46_privacy_policy_privacy`                       | `/privacy`                       | Legal review required before publication.                                                             |
| `w_47_community_rules_community_rules`              | `/community-rules`               | Must be finalized before communities open.                                                            |
| `w_48_attribution_sources_sources`                  | `/sources`                       | Future provider/source attribution registry.                                                          |
| `w_49_404_not_found`                                | framework not-found route        | Use a custom branded not-found screen in a later polish slice.                                        |
| `w_50_500_maintenance`                              | error/maintenance route          | Use a custom branded error/maintenance screen in a later polish slice.                                |

## Remaining Android references

| Reference                              | Intended route/state                  | Status / dependency                                                                         |
| -------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------- |
| `a_01_android_splash`                  | Native launch/splash                  | App-level launch treatment; not a content route.                                            |
| `a_02_android_onboarding`              | `/onboarding`                         | Future optional-account onboarding.                                                         |
| `a_04_android_sign_up`                 | `/auth` sign-up mode                  | Covered by the existing auth screen modes.                                                  |
| `a_10_android_article_detail`          | `/news/[slug]`                        | Pending verified/first-party article records and attribution.                               |
| `a_13_android_competition_detail`      | `/competitions/[id]`                  | Future catalog slice.                                                                       |
| `a_14_android_team_detail`             | `/teams/[id]`                         | Future catalog slice.                                                                       |
| `a_15_android_player_detail`           | `/players/[id]`                       | Future catalog slice.                                                                       |
| `a_17_android_community_feed`          | `/communities/[slug]`                 | Blocked until moderation and publishing safeguards are ready.                               |
| `a_18_android_post_detail`             | `/communities/[slug]/posts/[id]`      | Blocked with community feeds.                                                               |
| `a_19_android_create_post`             | `/communities/create`                 | Blocked with community publishing.                                                          |
| `a_21_android_notifications`           | `/notifications`                      | Future account feature.                                                                     |
| `a_22_android_profile`                 | `/profile`                            | Future account feature; current bottom-nav profile entry opens auth.                        |
| `a_23_android_saved`                   | `/saved`                              | Future account feature.                                                                     |
| `a_24_android_settings`                | `/settings`                           | Future account settings.                                                                    |
| `a_25_android_notification_settings`   | `/settings/notifications`             | Future account settings.                                                                    |
| `a_26_android_privacy_settings`        | `/settings/privacy`                   | Future account/privacy slice.                                                               |
| `a_27_android_report_content`          | `/report`                             | Future moderation/reporting flow; required before user-generated content opens.             |
| `a_28_android_about_legal`             | `/about` and legal routes             | Future static/legal pages; legal review required.                                           |
| `a_29_31_android_empty_offline_states` | Shared loading, empty, offline states | Shared data-state component is in place; network-offline/retry handling remains incomplete. |
| `a_32_android_permission_prompt`       | Permission prompt                     | Implement only alongside a feature that needs a platform permission.                        |
| `a_33_android_share_deep_link`         | Share/deep-link handling              | Future navigation/integration slice.                                                        |
| `a_34_android_removed_content`         | Removed-content state                 | Future moderation/content lifecycle slice.                                                  |
| `a_35_android_account_disabled`        | Disabled-account state                | Future auth/moderation lifecycle slice.                                                     |

## Guardrails for the next slices

- Keep guest access for public content; do not make account creation a browsing requirement.
- Do not display scores, fixtures, publisher stories, member totals, freshness timestamps, or provenance until there is a real source and permitted use. Prefer an explicit “Unavailable” state to a zero or fabricated value.
- Do not open posting/joining flows until community rules, reporting, and moderation are implemented.
- Keep OAuth configuration optional and explicitly configured; phone/SMS remains excluded.
- Keep the P1 exit gate open until its hosted/integration checks are satisfied; do not begin P2.
