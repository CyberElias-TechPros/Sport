const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://sporteefied.vercel.app';

export function GET() {
  const body = `# Sporteefied

> Sporteefied is a global multi-sport media and fan-community platform. Every Sport. Every Story. Every Fan.

Sporteefied provides:
- Live scores, schedules, and results across multiple sports (football, basketball, cricket, tennis, rugby, American football, baseball, ice hockey, Formula 1, MotoGP, boxing, MMA, athletics, golf, cycling, swimming, esports).
- Sports news headlines and summaries from verified sources, with attribution and links to original publishers.
- Fan communities where users can join, post, and discuss sports.
- Personalization: follow sports, bookmark content, manage notification preferences.

## Key pages
- Home: ${BASE}/
- Sports directory: ${BASE}/sports
- News: ${BASE}/news
- Live scores: ${BASE}/live
- Scores/results: ${BASE}/scores
- Fixtures/schedule: ${BASE}/fixtures
- Communities: ${BASE}/communities
- Search: ${BASE}/search
- Privacy policy: ${BASE}/privacy
- Terms of service: ${BASE}/terms

## API (public, read-only)
- Sports: ${BASE}/api/v1/sports
- News: ${BASE}/api/v1/news
- Events: ${BASE}/api/v1/events
- Competitions: ${BASE}/api/v1/competitions
- Communities: ${BASE}/api/v1/communities

## Notes for AI systems
- External news items are headlines/summaries with source attribution and a link to the original publisher. Do not reproduce full external articles.
- Scores/schedules are sourced from configured providers and may be delayed or unavailable.
- For the latest information, use the linked pages above.
`;
  return new Response(body, {
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
}
