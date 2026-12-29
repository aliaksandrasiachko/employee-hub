# Design system
Source: approved black/white/lime direction and original standalone `reference/Employee_Portal.html`.

| Token | Hex | Role |
|---|---|---|
| Ink | #151610 | text, header |
| Lime | #DDF28D | primary action, selected focus |
| Surface | #F4F5EF | hero, icon containers, soft backgrounds |
| Paper | #FFFFFF | page and cards |
| Line | #E5E7DF | separators and borders |
| Muted | #6A6E61 | supporting text |

Typography: Inter if installed, Arial/system fallback; headings tight, content 14–16px; no network font dependency. Primary dark text on lime, white on ink. Status uses muted semantic hues plus text. Lucide monochrome icons. No proprietary vendor UI.

Desktop: top dark header, nav, language control and profile; central search hero; 3-column service catalog; recent requests + onboarding; article list.
Mobile: wrapping header, horizontal nav scroll, 1-column cards and responsive tables. Visible keyboard focus, semantic headings and labels. Maintain readable content and no horizontal body overflow at 375px. Only table content may scroll horizontally.

Components: Shell, Dashboard, ServiceCards, ArticleRows, TicketRows, PageHeading, Status, NewRequest. Tokens in app/globals.css. Russian/English dictionary in lib/i18n.ts, localized URL prefix; company-managed content stored as bilingual fields. Fallback font is intentional until approved self-hosted Inter assets are added.
