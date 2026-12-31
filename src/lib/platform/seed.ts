import type { Campaign, Contribution, PlatformState, User } from "./types";

/** Example people and campaigns. Every person and figure here is invented. */
const user = (id: string, name: string, role: User["role"], credits: number, photo = ""): User => ({
  id,
  name,
  role,
  credits,
  photo,
  email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
});
const NADIA = user("u-nadia", "Nadia Rahman", "supporter", 320, "face:1");
const RAFIQ = user("u-rafiq", "Rafiq Hossain", "creator", 20, "face:2");
const AMARA = user("u-amara", "Amara Osei", "creator", 20, "face:3");
const KENJI = user("u-kenji", "Kenji Mori", "supporter", 140, "face:4");
const TANVIR = user("u-tanvir", "Tanvir Alam", "supporter", 85);
const FARHANA = user("u-farhana", "Farhana Islam", "admin", 0);

let cached: { day: string; state: PlatformState } | null = null;

/** Dates count from today, so the example campaigns never go stale. */
export function getSeed(): PlatformState {
  const day = new Date().toISOString().slice(0, 10);
  if (cached?.day === day) return cached.state;
  const at = (offset: number) => new Date(Date.parse(day) + offset * 86_400_000).toISOString();
  const date = (offset: number) => at(offset).slice(0, 10);

  const campaign = (
    id: string,
    by: User,
    category: Campaign["category"],
    title: string,
    raised: number,
    goal: number,
    minimum: number,
    ends: number,
    reward: string,
    story: string,
    status: Campaign["status"] = "approved",
  ): Campaign => ({
    id,
    title,
    story,
    category,
    goal,
    minimum,
    reward,
    raised,
    status,
    deadline: date(ends),
    image: `cover:${id}`,
    creatorEmail: by.email,
    creatorName: by.name,
  });

  const campaigns = [
    campaign(
      "boat",
      AMARA,
      "Education",
      "A floating library for river schools",
      7350,
      8000,
      10,
      18,
      "A postcard drawn by one of the readers, and your name painted inside the cabin.",
      "When the water rises, the road to school disappears for weeks. We are fitting out a retired cargo boat with shelves, solar lamps and a reading deck so the library can come to the children instead.\n\nThe hull is repaired and the first 900 books are sorted. Your credits pay for the roof, the lamps and a year of fuel for a route that stops at eleven landing points.",
    ),
    campaign(
      "prosthetic",
      AMARA,
      "Technology",
      "Open-source hands, printed close to home",
      6240,
      7500,
      20,
      41,
      "The full design files, plus a monthly build diary from the workshop.",
      "A prosthetic hand should not take eight months and three trips to the capital. Our small workshop scans, prints and fits one in nine days, and every design is free for others to use.\n\nThis round pays for two more printers, a stock of grip parts and training for four technicians who will run a second bench.",
    ),
    campaign(
      "clinic",
      RAFIQ,
      "Health",
      "A clinic van for forty villages",
      5600,
      9000,
      15,
      33,
      "A quarterly letter from the medical team with the route map and visit count.",
      "One doctor, one nurse and one van. The mobile clinic will visit each village every three weeks for blood pressure checks, maternal care and basic medicines.\n\nWe have the van and the licence. We still need the examination bed, a vaccine fridge and the first six months of supplies.",
    ),
    campaign(
      "pump",
      RAFIQ,
      "Community",
      "Help us build a solar-powered water pump",
      4820,
      6000,
      10,
      24,
      "Your name on the pump house wall and a photo from opening day.",
      "The nearest clean well is a forty-minute walk, usually made by girls before school. A solar pump will bring water to a tap stand in the middle of the village, with no diesel to buy.\n\nThe borehole test is complete and the village has formed a water committee. Your credits cover the panels, the pump and the storage tank.",
    ),
    campaign(
      "loom",
      AMARA,
      "Art",
      "Keep the jamdani looms running",
      3100,
      5000,
      25,
      52,
      "A handwoven bookmark, or a scarf for contributions over 500 credits.",
      "Jamdani is woven by hand, one motif at a time, and the last master weavers in our lane are in their seventies. We want to pay six apprentices to learn beside them for a year.\n\nThe money goes to wages, yarn and the repair of four wooden looms. Everything they weave will be sold under their own names.",
    ),
    campaign(
      "mural",
      RAFIQ,
      "Art",
      "Paint the longest rickshaw-art wall in Dhaka",
      2480,
      2400,
      5,
      9,
      "A printed poster of the finished wall.",
      "Rickshaw painters are losing work to printed panels. We are inviting twelve of them to cover a full street wall with birds, rivers and film stars in the style that made them known.\n\nThe goal is met. Anything extra buys weatherproof varnish and lunch for the neighbourhood painting day.",
    ),
    campaign(
      "garden",
      AMARA,
      "Environment",
      "Rooftop gardens for one crowded block",
      1180,
      3000,
      5,
      66,
      "A packet of seeds saved from the first harvest.",
      "Nineteen flat roofs, one block, and almost no green. We will build raised beds from salvaged wood and share the harvest between the families below.\n\nThree roofs are already growing gourds and tomatoes. The next sixteen need soil, drip lines and a structural check.",
    ),
    campaign(
      "film",
      AMARA,
      "Art",
      "First Flush, a film from the tea gardens",
      940,
      4500,
      20,
      -12,
      "A private screening link and your name in the credits.",
      "A quiet feature about three generations of tea pickers, shot on location with a crew of eleven. This campaign has closed and the team is planning its next step.",
    ),
    campaign(
      "shelter",
      RAFIQ,
      "Community",
      "Homes that stay dry when the cyclone comes",
      0,
      12000,
      20,
      75,
      "A build report with drawings anyone can reuse.",
      "We are raising eight coastal homes on concrete stilts, built by local masons with storm-rated roofs. Each house doubles as a refuge for three neighbouring families.",
      "pending",
    ),
    campaign(
      "bike",
      AMARA,
      "Technology",
      "Electric cargo bikes built by women mechanics",
      0,
      5500,
      15,
      60,
      "A workshop visit and a test ride.",
      "Our workshop trains women to build and repair electric cargo bikes, then leases them to small traders at a fair daily rate. This round funds ten frames and a charging shed.",
      "pending",
    ),
  ];

  const give = (
    n: number,
    who: User,
    campaignId: string,
    amount: number,
    status: Contribution["status"],
    ago: number,
    message = "",
  ): Contribution => {
    const c = campaigns.find((x) => x.id === campaignId)!;
    return {
      id: `c-${n}`,
      campaignId,
      campaignTitle: c.title,
      amount,
      message,
      supporterEmail: who.email,
      supporterName: who.name,
      creatorEmail: c.creatorEmail,
      creatorName: c.creatorName,
      date: at(-ago),
      status,
    };
  };
  const contributions = [
    give(
      1,
      NADIA,
      "pump",
      40,
      "pending",
      1,
      "My grandmother walked for water too. Good luck with the opening.",
    ),
    give(2, KENJI, "clinic", 60, "pending", 1, "Happy to help with the vaccine fridge."),
    give(3, TANVIR, "mural", 25, "pending", 2, "Please save a corner for a peacock!"),
    give(4, NADIA, "boat", 50, "approved", 4, "For the reading lamps."),
    give(5, NADIA, "loom", 75, "approved", 7),
    give(6, KENJI, "pump", 100, "approved", 8),
    give(7, NADIA, "garden", 20, "pending", 2),
    give(8, NADIA, "prosthetic", 60, "approved", 11),
    give(9, NADIA, "film", 20, "rejected", 19),
    give(10, NADIA, "clinic", 30, "approved", 21),
    give(11, NADIA, "mural", 15, "approved", 23),
    give(12, NADIA, "pump", 25, "approved", 28),
    give(13, NADIA, "boat", 20, "approved", 34),
    give(14, NADIA, "loom", 25, "rejected", 38),
  ];

  const state: PlatformState = {
    version: 1,
    sessionUserId: null,
    users: [NADIA, RAFIQ, AMARA, KENJI, TANVIR, FARHANA],
    campaigns,
    contributions,
    withdrawals: [
      {
        id: "w-1",
        creatorEmail: RAFIQ.email,
        creatorName: RAFIQ.name,
        credits: 1000,
        amount: 50,
        system: "bKash",
        account: "Example account 1",
        date: at(-2),
        status: "pending",
      },
      {
        id: "w-2",
        creatorEmail: RAFIQ.email,
        creatorName: RAFIQ.name,
        credits: 2000,
        amount: 100,
        system: "Nagad",
        account: "Example account 2",
        date: at(-26),
        status: "approved",
      },
      {
        id: "w-3",
        creatorEmail: AMARA.email,
        creatorName: AMARA.name,
        credits: 3000,
        amount: 150,
        system: "Stripe",
        account: "Example account 3",
        date: at(-5),
        status: "pending",
      },
    ],
    payments: [
      {
        id: "p-1",
        supporterEmail: NADIA.email,
        credits: 300,
        price: 25,
        method: "Example record",
        date: at(-12),
      },
      {
        id: "p-2",
        supporterEmail: NADIA.email,
        credits: 300,
        price: 25,
        method: "Example record",
        date: at(-40),
      },
      {
        id: "p-3",
        supporterEmail: KENJI.email,
        credits: 300,
        price: 25,
        method: "Example record",
        date: at(-15),
      },
    ],
    notifications: [
      {
        id: "n-1",
        toEmail: RAFIQ.email,
        message:
          "Nadia Rahman contributed 40 credits to Help us build a solar-powered water pump. Review it now.",
        actionRoute: "/dashboard",
        time: at(-1),
      },
      {
        id: "n-2",
        toEmail: NADIA.email,
        message:
          "Your contribution of 50 credits to A floating library for river schools was approved by Amara Osei.",
        actionRoute: "/dashboard/contributions",
        time: at(-3),
      },
      {
        id: "n-3",
        toEmail: RAFIQ.email,
        message: "Your withdrawal of 2000 credits ($100.00) was approved.",
        actionRoute: "/dashboard/payments",
        time: at(-25),
      },
    ],
    reports: [
      {
        id: "r-1",
        campaignId: "garden",
        campaignTitle: "Rooftop gardens for one crowded block",
        reporterName: TANVIR.name,
        reporterEmail: TANVIR.email,
        reason: "The story says three roofs are already planted, but there are no photos of them.",
        date: at(-3),
      },
    ],
  };
  cached = { day, state };
  return state;
}
