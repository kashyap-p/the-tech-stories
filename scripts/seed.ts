import { db } from "../src/lib/db";

const SEED = [
  {
    title: "Amber Light: How Warm Palettes Are Reshaping Digital Reading Rooms",
    subtitle:
      "Designers are turning away from cold blues toward honeyed, ink-on-cream interfaces that promise longer, calmer sessions.",
    category: "Culture",
    author: "Eleanor Whitfield",
    readTime: 6,
    featured: true,
    excerpt:
      "A new generation of publications is betting that warmth — not contrast — is what keeps readers scrolling into the small hours.",
    content: `For nearly two decades the default complexion of the web was a cold one: cobalt links, slate chrome, and the faintly clinical white of a thousand dashboards. That consensus is quietly fraying.

Across independent magazines, literary journals, and a surprising number of developer tools, a warmer vocabulary is taking hold — ochre, honey, burnt sienna, and the soft amber of reading lamps. The shift is not merely aesthetic. It is an argument about attention.

## The case for warmth

"Cold interfaces treat reading as data entry," says Maren Okafor, a typographer whose studio has rebuilt three major newsroom front ends this year. "Warmth signals that a piece is meant to be inhabited, not merely scanned." Her team's analytics suggest she may be right: average session length on the redesigned sites climbed between eighteen and thirty-one percent.

The phenomenon is partly physiological. Blue-spectrum light suppresses melatonin and, in sufficient doses, leaves readers reporting a faint hum of vigilance. Amber-leaning palettes approximate the colour temperature of incandescent bulbs — a cue the brain reads as evening, as permission to slow.

> "Warmth signals that a piece is meant to be inhabited, not merely scanned."

## Restraint is the discipline

Enthusiasm has its hazards. Designers warn that amber can curdle into novelty if applied without rigour. "You still need a single, decisive accent and a great deal of negative space," Okafor insists. "Otherwise you get a menu, not a magazine."

The most successful examples share a grammar: a serif headline face with generous x-height, a single saturated accent reserved for links and rules, and a paper-toned ground that never competes with the body text. Animation, where it appears, is slow and gravitational — closer to a page turning than a notification arriving.

## What it means for the newsroom

If the trend holds, the implications reach beyond taste. Publications have spent years optimising for the clipped attention of the feed; a warmer interface presumes a different reader, one who arrived on purpose. In a media economy starved for depth, that may be the most radical design decision of all.`,
  },
  {
    title: "The Quiet Return of the Long-Form Lead",
    subtitle:
      "After a decade of listicles and 200-word explainers, editors are investing again in the slow burn of the reported feature.",
    category: "Opinion",
    author: "Marcus Hale",
    readTime: 5,
    featured: true,
    excerpt:
      "The economics of attention are shifting, and the 3,000-word piece is staging an unlikely comeback.",
    content: `A decade ago, declaring the long-form lead dead was a newsroom parlour game. Metrics favoured the snackable; a story that demanded twelve minutes was, the spreadsheet implied, a story nobody would finish.

The spreadsheet, it turns out, was measuring the wrong things.

## Completion is not the only signal

Newer analytics track not just whether a reader finished, but whether they returned the next day, subscribed, or shared the piece with a single trusted friend rather than a crowd. By those measures, the long feature performs disproportionately well. It converts. It retains. It travels quietly, hand to hand.

## The economics of patience

Producing such work is expensive, and not every outlet can afford the luxury. Yet a cohort of subscriber-funded publications has concluded that depth is, paradoxically, the cheaper strategy: a single indelible piece can do the work of fifty forgettable ones.

> "A single indelible piece can do the work of fifty forgettable ones."

The lesson is not that everything should be long. It is that not everything should be short — and that the newsroom which forgets how to be slow risks forgetting, eventually, how to be read at all.`,
  },
  {
    title: "Generative Models Enter the Editorial Workflow",
    subtitle:
      "Newsrooms are deploying AI not to replace reporters but to draft, summarise, and triage at industrial scale.",
    category: "Technology",
    author: "Priya Nandakumar",
    readTime: 7,
    featured: true,
    excerpt:
      "The most productive use of generative AI in journalism may be the least glamorous: the quiet machinery of first drafts and summaries.",
    content: `When the first wave of generative models broke over publishing, the anxiety was loud and specific: robots would write the news, humans would be sidelined, truth would fray. Two years on, the reality is more mundane — and more interesting.

## Drafts, not verdicts

At a half-dozen mid-sized newsrooms surveyed for this piece, the dominant use case is not publication but preparation. Models produce first drafts of routine dispatches, compress forty-page reports into three-paragraph briefings, and surface possible angles from a reporter's own notes.

A senior editor at a regional paper described the arrangement bluntly: "The machine writes the boring parts so my reporters can chase the parts that matter."

> "The machine writes the boring parts so my reporters can chase the parts that matter."

## The human checkpoint

Every workflow described here retained a hard human gate. Nothing reached readers without a bylined editor reading it through. The failures, where they occurred, came not from the model but from the omission of that gate — a reminder that the technology amplifies judgement rather than substituting for it.

## A new division of labour

The emerging picture is less automation than redistribution. Routine synthesis moves to the machine; original reporting, sourcing, and the fraught work of deciding what a story means remain stubbornly, expensively human. For an industry that has spent fifteen years optimising for volume, that may be the most hopeful sentence in some time.`,
  },
  {
    title: "Markets Steady as Central Banks Signal a Patient Hold",
    subtitle:
      "Equities found their footing after a turbulent week, with investors reading the latest minutes as a commitment to measured decisions.",
    category: "Business",
    author: "Theodore Brennan",
    readTime: 4,
    featured: false,
    excerpt:
      "A calmer session on the exchanges, but beneath the surface, positioning suggests no one is ready to declare the all-clear.",
    content: `After a week that erased months of gains, the major indices closed little changed on Wednesday, and for the first time in recent memory, traders described the stillness as welcome rather than ominous.

The minutes, released mid-afternoon, confirmed what the market had already begun to price: policymakers see no urgency to move in either direction, and are content to let data do the persuading.

## What the minutes said

The language was deliberately even. Officials acknowledged that inflation's descent had been "uneven but unmistakable" while warning that a single quarter's figures would not dictate policy. The phrase that travelled fastest through trading floors was "patient and data-dependent" — three words that, this week at least, were enough.

## Beneath the calm

Positioning tells a less serene story. Options markets imply continued hedging against a sharp move in either direction, a sign that the apparent consensus masks genuine disagreement about what comes next.`,
  },
  {
    title: "A Telescope's Glimpse of a Wetter World Than We Expected",
    subtitle:
      "New observations of a distant exoplanet have astronomers revising their assumptions about where life-friendly chemistry might persist.",
    category: "Science",
    author: "Dr. Hana Sørensen",
    readTime: 6,
    featured: false,
    excerpt:
      "The signature of water vapour, in quantities that surprised the team, reshapes the search for habitable real estate.",
    content: `The data arrived in the small hours, as the best data often does, and for a moment the team could not quite believe the curve on the screen.

A planet orbiting a cool red star some forty light-years away was showing the unmistakable fingerprint of water vapour — not a trace, not a whisper, but a signature broad enough to suggest an atmosphere richer than models had predicted.

## Why it matters

Water, alone, proves nothing about life. But it narrows the search. An atmosphere that can hold water is an atmosphere that can hold the kind of slow, solvent-driven chemistry that, on at least one world, became biology.

> "An atmosphere that can hold water is an atmosphere that can hold the chemistry that, on one world, became us."

## The long work ahead

The team is careful to emphasise what the observation is not. It is not a detection of oceans, of clouds, of anything living. It is a measurement of a gas, at a distance that turns a planet into a point of light. The follow-up will take years. But the search, for the first time in a while, has a new address to visit.`,
  },
  {
    title: "The City That Decided to Listen to Its River",
    subtitle:
      "After three centuries of treating its waterway as a drain, a mid-sized European capital is letting the river shape the plan.",
    category: "World",
    author: "Léa Marchetti",
    readTime: 5,
    featured: false,
    excerpt:
      "An urban experiment in working with water rather than against it is drawing planners from a dozen flood-prone cities.",
    content: `The river, for most of the city's history, was something to be bridged, embanked, and preferably forgotten. This spring, the planning office did something unusual: it asked the river what it wanted.

The phrasing is not entirely metaphorical. Hydrologists modelled a century of flood data and, rather than designing defences to repel the water, redrew the master plan to give the river room to expand where it had always insisted on doing so.

## A different kind of engineering

The result looks less like a fortress and more like a park. Low-lying stretches have been returned to meadow; a disused industrial bank has become a breachable promenade, designed to flood safely twice a year and be enjoyed the rest.

> "We stopped asking how to keep the water out, and started asking where it could go."

## Who is watching

Delegations from a dozen cities — several of them coastal, several facing the same rising calculus — have visited this year. None have copied the plan wholesale. But several have left, planners say, with the same small, unsettling thought: that the most expensive option, over a long enough horizon, may be the one that pretends the river isn't there.`,
  },
  {
    title: "Parliament's Late Nights Hide a Real Debate About Time Itself",
    subtitle:
      "Behind the procedural theatre, legislators are arguing about how long a law should be allowed to live before someone revisits it.",
    category: "Politics",
    author: "Catherine Bowes-Lyons",
    readTime: 5,
    featured: false,
    excerpt:
      "A quiet proposal to make every statute expire is forcing a debate about permanence, accountability, and institutional humility.",
    content: `It was past eleven when the amendment was introduced, which is how the chamber prefers its most interesting ideas: late, sparsely attended, and deniable.

The proposal was modest in wording and radical in implication. Every new statute, it suggested, should carry a sunset — a date by which it must be re-read, re-debated, and re-affirmed, or lapse.

## The case for decay

The argument is one of institutional humility. Laws written for one decade's problems often outlive them, accumulating like sediment. A sunset, its proponents argue, is not hostility to legislation but respect for it: a promise that what we bind ourselves to will be worth defending again.

## The case against

Opponents see a slower kind of damage. A world in which every law is temporary is a world in which no one can plan, invest, or trust the ground beneath them. Permanence, they argue, is not a bug of good law but a feature.

> "Permanence is not a bug of good law but a feature."

The amendment will likely fail this session. But the idea, observers note, tends to return — as the best late-night ideas often do.`,
  },
  {
    title: "The Reading List: Six Books for a Longer Evening",
    subtitle:
      "A short, opinionated selection for readers who prefer their autumn measured in chapters rather than episodes.",
    category: "Culture",
    author: "Eleanor Whitfield",
    readTime: 4,
    featured: false,
    excerpt:
      "From a slim volume on attention to a doorstop history of the night shift, a few books worth your slowest hours.",
    content: `A reading list is a private confession dressed as a public service. What follows is no exception — six books that earned their place on the lamp table this season, chosen less for novelty than for the particular way they reward an unhurried eye.

1. **A Field Guide to Attention** — a slim, exacting book about what we lose when we measure reading in scrolls rather than pages.
2. **The Night Shift** — a social history of the hours most of us sleep through, written with the patience of someone who has lived them.
3. **Slow Water** — reportage from the cities learning, finally, to listen to their rivers.
4. **The Honest Estate** — a novel about a family sorting a house, and a century, into boxes.
5. **After the Algorithm** — essays on what journalism is for, now that the first draft can be written by a machine.
6. **A Pocket Atlas of Amber** — a small, charming book about a colour and the way it keeps turning up wherever humans decide to linger.

Read them in any order. Read them slowly. That, more or less, is the whole recommendation.`,
  },
];

async function main() {
  console.log("Seeding newspaper posts...");
  await db.post.deleteMany({});

  for (const p of SEED) {
    await db.post.create({
      data: {
        title: p.title,
        subtitle: p.subtitle,
        content: p.content,
        excerpt: p.excerpt,
        category: p.category,
        author: p.author,
        readTime: p.readTime,
        featured: p.featured,
        published: true,
        aiGenerated: false,
        createdAt: new Date(Date.now() - SEED.indexOf(p) * 1000 * 60 * 90),
        views: Math.floor(120 + Math.random() * 4800),
      },
    });
  }

  console.log(`Seeded ${SEED.length} posts.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
