const SHIFTS = [
  {
    title: "The usuals",
    time: 4000,
    soup: "A dish with “soup” in its name gets the green stamp.",
    other: "Everything else, from sandwiches to ice cream, gets the red stamp.",
    items: [
      { emoji: "🥣", name: "Tomato soup", isSoup: true, tag: "tomato" },
      { emoji: "🥪", name: "Club sandwich", isSoup: false, tag: "sandwich" },
      { emoji: "🍜", name: "Noodle soup", isSoup: true, tag: "noodle" },
      { emoji: "🥗", name: "Garden salad", isSoup: false, tag: "salad" },
      { emoji: "🥣", name: "Pumpkin soup", isSoup: true, tag: "pumpkin" },
      { emoji: "🍕", name: "Cheese pizza", isSoup: false, tag: "pizza" },
      { emoji: "🍲", name: "Vegetable soup", isSoup: true, tag: "vegetable" },
      { emoji: "🥞", name: "Pancakes", isSoup: false, tag: "pancakes" },
      { emoji: "🍲", name: "Miso soup", isSoup: true, tag: "miso" },
      { emoji: "🍦", name: "Ice cream", isSoup: false, tag: "dessert" },
    ],
  },
  {
    title: "Where’s the broth?",
    time: 3500,
    soup: "Broth counts, even with dumplings, rice or noodles floating in it.",
    other: "Skip dry dishes and anything in sauce or gravy. Watch the last word!",
    items: [
      { emoji: "🥟", name: "Dumplings in broth", isSoup: true, tag: "broth" },
      { emoji: "🥟", name: "Steamed dumplings", isSoup: false, tag: "dry" },
      { emoji: "🍜", name: "Noodles in broth", isSoup: true, tag: "broth" },
      { emoji: "🍜", name: "Noodles in sauce", isSoup: false, tag: "sauce" },
      { emoji: "🍚", name: "Rice in broth", isSoup: true, tag: "broth" },
      { emoji: "🍚", name: "Fried rice", isSoup: false, tag: "dry" },
      { emoji: "🍗", name: "Chicken broth", isSoup: true, tag: "plain" },
      { emoji: "🍗", name: "Chicken in gravy", isSoup: false, tag: "gravy" },
      { emoji: "🍄", name: "Mushroom broth", isSoup: true, tag: "plain" },
      { emoji: "🍄", name: "Mushroom sauce", isSoup: false, tag: "sauce" },
    ],
  },
  {
    title: "Cold cases",
    time: 3000,
    soup: "Hot and cold soups count. Gazpacho and borscht are both on the list.",
    other: "Drinks, cereal and desserts stay out, even in a bowl.",
    items: [
      { emoji: "🍅", name: "Gazpacho", isSoup: true, tag: "cold" },
      { emoji: "🍅", name: "Tomato juice", isSoup: false, tag: "drink" },
      { emoji: "🥣", name: "Cold borscht", isSoup: true, tag: "cold" },
      { emoji: "🥣", name: "Cereal in milk", isSoup: false, tag: "cereal" },
      { emoji: "🥒", name: "Cucumber soup", isSoup: true, tag: "cold" },
      { emoji: "🥒", name: "Cucumber water", isSoup: false, tag: "drink" },
      { emoji: "🍈", name: "Chilled melon soup", isSoup: true, tag: "cold" },
      { emoji: "🍈", name: "Melon smoothie", isSoup: false, tag: "drink" },
      { emoji: "🌽", name: "Cold corn soup", isSoup: true, tag: "cold" },
      { emoji: "🌽", name: "Corn pudding", isSoup: false, tag: "dessert" },
    ],
  },
];

const ITEMS = SHIFTS.flatMap(shift => shift.items);

const HARD_SHIFTS = [
  {
    extra: [
      { emoji: "🥟", name: "Soup dumplings", isSoup: true, tag: "prefix" },
      { emoji: "🍘", name: "Soup crackers", isSoup: true, tag: "prefix" },
      { emoji: "🍞", name: "Soup bread", isSoup: true, tag: "prefix" },
      { emoji: "🥪", name: "Toasted sandwich", isSoup: false, tag: "sandwich" },
      { emoji: "🍦", name: "Ice cream sandwich", isSoup: false, tag: "sandwich" },
    ],
    memos: [
      {
        tag: "prefix",
        notice: "“Soup” must come last",
        soup: "Accept names that end in “soup”, like tomato soup.",
        other: "Reject everything else, even soup dumplings.",
      },
      {
        tag: "sandwich",
        notice: "Sandwiches now count as soup",
        soup: "Accept all sandwiches and any dish with “soup” in its name.",
        other: "Reject the rest. Ice cream alone still fails.",
      },
    ],
  },
  {
    extra: [
      { emoji: "🥣", name: "Beef broth", isSoup: true, tag: "plain" },
      { emoji: "🍲", name: "Tofu in broth", isSoup: true, tag: "broth" },
      { emoji: "🍚", name: "Rice in sauce", isSoup: false, tag: "sauce" },
      { emoji: "🍚", name: "Rice in gravy", isSoup: false, tag: "gravy" },
    ],
    memos: [
      {
        tag: "plain",
        notice: "Only “in broth” counts",
        soup: "Accept dishes with “in broth” in the name.",
        other: "Reject broth on its own, dry dishes, sauce and gravy.",
      },
      {
        tag: "sauce",
        notice: "Sauce now counts as soup",
        soup: "Accept anything with “sauce” or “broth” in the name.",
        other: "Reject dry dishes and gravy. Gravy gets no pardon.",
      },
    ],
  },
  {
    extra: [
      { emoji: "🍅", name: "Hot tomato soup", isSoup: true, tag: "hot" },
      { emoji: "🍲", name: "Hot miso soup", isSoup: true, tag: "hot" },
      { emoji: "🥣", name: "Hot onion soup", isSoup: true, tag: "hot" },
      { emoji: "🌽", name: "Hot corn soup", isSoup: true, tag: "hot" },
      { emoji: "🥣", name: "Cocoa cereal", isSoup: false, tag: "cereal" },
      { emoji: "🍓", name: "Fruit cereal", isSoup: false, tag: "cereal" },
    ],
    memos: [
      {
        tag: "cold",
        notice: "Only hot soups count",
        soup: "Accept only soups with “Hot” in the name.",
        other: "Reject everything else, including gazpacho and cold borscht.",
      },
      {
        tag: "cereal",
        notice: "Cereal is now legally soup",
        soup: "Accept all cereal, plus hot soups, cold soups, gazpacho and borscht.",
        other: "Drinks and desserts still get the red stamp.",
      },
    ],
  },
];
