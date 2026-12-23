/* Content: 4 themes, 8 mini-quests, 24 scenarios (12 implied meaning + 12 logic), 13 stickers. */
(function () {
  "use strict";

  var THEMES = [
    { id: "food", name: "Food & Diners", tag: "Waffles, pizza, menus", c1: "#ff7043", c2: "#ffb300" },
    { id: "game", name: "Game World", tag: "Quests, keys, teammates", c1: "#7e57c2", c2: "#26c6da" },
    { id: "sports", name: "Sports Arena", tag: "Scores, teams, coaches", c1: "#1565c0", c2: "#43a047" },
    { id: "school", name: "School & Friends", tag: "Lockers, lunch, hangouts", c1: "#ec407a", c2: "#7e57c2" }
  ];

  var SCENARIOS = [
    /* ================= FOOD ================= */
    {
      id: "food-i1", theme: "food", skill: "implied", scene: "food-waffles",
      lines: ["Maya looks at the menu and says,", "\u201cI keep thinking about those waffles from last Saturday.\u201d"],
      question: "What does Maya really mean?",
      choices: [
        { t: "She wants to order waffles.", icon: "waffle", ok: true },
        { t: "She is talking about last week.", icon: "calendar" },
        { t: "She does not like waffles.", icon: "no" }
      ],
      cue: "\u201cthinking about those waffles\u201d",
      hint: "Listen to \u201cthinking about those waffles.\u201d Maya is giving a hint about what she wants to eat.",
      why: "Maya did not say \u201cI want waffles,\u201d but talking about them like that is a hint. She wants waffles!"
    },
    {
      id: "food-l1", theme: "food", skill: "logic", title: "Breakfast Budget",
      clues: [
        { label: "Menu", pic: "menu", rows: [["Waffle plate", "$9"], ["Pancakes", "$6"], ["Eggs & toast", "$5"]] },
        { label: "Your wallet", pic: "cash", amount: "$7" }
      ],
      question: "Which is the most expensive meal you can buy with $7?",
      choices: [
        { t: "Pancakes ($6)", icon: "pancakes", ok: true },
        { t: "Waffle plate ($9)", icon: "waffle" },
        { t: "Eggs & toast ($5)", icon: "eggs" }
      ],
      key: [1, 0],
      hint: "You have $7. $9 is more than $7, so the waffle plate is too much. $6 fits, and it costs more than $5.",
      why: "Pancakes cost $6, and $6 is less than $7. They are the most expensive meal that fits your $7."
    },
    {
      id: "food-i2", theme: "food", skill: "implied", scene: "food-check",
      lines: ["You finished your pasta. The server brings the check and asks,", "\u201cCan I get you anything else?\u201d"],
      question: "What is the server really asking?",
      choices: [
        { t: "Are you ready for the check, or do you want dessert?", icon: "check", ok: true },
        { t: "The server wants to take your plate.", icon: "pasta" },
        { t: "The server is asking for directions.", icon: "question" }
      ],
      cue: "brings the check",
      hint: "Look: the server is holding the check. Asking \u201canything else?\u201d is a polite way to ask if you are done.",
      why: "The server brought the check and asked politely. It means: are you all done, or do you want something more?"
    },

    {
      id: "food-l2", theme: "food", skill: "logic", title: "Pizza Party Plan",
      clues: [
        { label: "Party rule", pic: "note", text: "Each pizza feeds 3 people." },
        { label: "Guest list", pic: "people", count: 7, text: "7 friends are coming." }
      ],
      question: "How many pizzas do you need?",
      choices: [
        { t: "2 pizzas", icon: "pizza" },
        { t: "3 pizzas", icon: "pizza", ok: true },
        { t: "7 pizzas", icon: "pizza" }
      ],
      key: [0, 1],
      hint: "2 pizzas feed 6 people, but 7 friends are coming. One friend would have no pizza!",
      why: "2 pizzas feed 6, which is not enough for 7. 3 pizzas feed 9, so everyone gets pizza."
    },
    {
      id: "food-i3", theme: "food", skill: "implied", scene: "food-cold",
      lines: ["Your friend rubs his arms and says,", "\u201cIt is freezing in here!\u201d"],
      question: "What does your friend really want?",
      choices: [
        { t: "He wants to go outside in the snow.", icon: "cold" },
        { t: "He wants someone to close the window or turn up the heat.", icon: "warm", ok: true },
        { t: "He wants a cold drink.", icon: "soda" }
      ],
      cue: "rubs his arms",
      hint: "He rubbed his arms and said \u201cfreezing.\u201d He is hinting that he wants to be warmer.",
      why: "Saying \u201cit is freezing\u201d is often a polite hint: please make it warmer in here."
    },
    {
      id: "food-l3", theme: "food", skill: "logic", title: "The Missing Order",
      clues: [
        { label: "Your order", pic: "list", items: [["Burger", "burger"], ["Fries", "fries"], ["Soda", "soda"]] },
        { label: "On your tray", pic: "list", items: [["Burger", "burger"], ["Soda", "soda"]] }
      ],
      question: "What is missing from your tray?",
      choices: [
        { t: "The burger", icon: "burger" },
        { t: "The fries", icon: "fries", ok: true },
        { t: "The soda", icon: "soda" }
      ],
      key: [0, 1],
      hint: "Check each item on your order. The burger is on the tray. The soda is on the tray. What is not there?",
      why: "You ordered a burger, fries, and a soda. The tray has the burger and soda, so the fries are missing."
    },

    /* ================= GAME ================= */
    {
      id: "game-i1", theme: "game", skill: "implied", scene: "game-lobby",
      lines: ["Your teammate says,", "\u201cThe lobby closes in 5 minutes. Are you ready?\u201d"],
      question: "What does your teammate really mean?",
      choices: [
        { t: "Hurry up, we need to start soon.", icon: "run", ok: true },
        { t: "The game is broken.", icon: "broken" },
        { t: "Let\u2019s stop playing for today.", icon: "sleep" }
      ],
      cue: "closes in 5 minutes",
      hint: "Look at the clock: the lobby closes in 5 minutes. Your teammate is hinting that time is short.",
      why: "Asking \u201care you ready?\u201d when time is almost up is a polite way to say \u201churry up!\u201d"
    },
    {
      id: "game-l1", theme: "game", skill: "logic", title: "The Star Door",
      clues: [
        { label: "Door signs", pic: "doors", doors: [["Blue door", "3 stars", "#42a5f5"], ["Gold door", "5 stars", "#ffb300"], ["Red door", "8 stars", "#e53935"]] },
        { label: "Your stars", pic: "stars", count: 5 }
      ],
      question: "Which door is the hardest one you can open?",
      choices: [
        { t: "The blue door", icon: "bluedoor" },
        { t: "The gold door", icon: "golddoor", ok: true },
        { t: "The red door", icon: "reddoor" }
      ],
      key: [0, 1],
      hint: "You have 5 stars. The red door needs 8, which is too many. The gold door needs exactly 5.",
      why: "With 5 stars you can open the blue door (3) and the gold door (5). The gold door is the hardest one you can open."
    },
    {
      id: "game-i2", theme: "game", skill: "implied", scene: "game-rematch",
      lines: ["You just beat your friend 5 to 2. Your friend smiles and says,", "\u201cGood game! Want to play one more round?\u201d"],
      question: "What does your friend really mean?",
      choices: [
        { t: "Your friend is mad and wants to quit.", icon: "no" },
        { t: "Your friend had fun and wants to keep playing.", icon: "controller", ok: true },
        { t: "Your friend wants to play a different game.", icon: "question" }
      ],
      cue: "smiles",
      hint: "Your friend is smiling and asking for one more round. That sounds like someone who had fun.",
      why: "\u201cGood game\u201d plus \u201cone more round\u201d means your friend enjoyed it and wants to play again."
    },

    {
      id: "game-l2", theme: "game", skill: "logic", title: "Boss Battle Health",
      clues: [
        { label: "Boss rule", pic: "note", text: "The boss has 10 hearts. Each sword hit takes 2 hearts." },
        { label: "Battle so far", pic: "hearts", total: 10, left: 4, text: "The boss has 4 hearts left." }
      ],
      question: "How many more hits to win?",
      choices: [
        { t: "1 hit", icon: "sword" },
        { t: "2 hits", icon: "sword", ok: true },
        { t: "4 hits", icon: "sword" }
      ],
      key: [0, 1],
      hint: "The boss has 4 hearts left. Each hit takes 2 hearts. 4 hearts \u00f7 2 = ?",
      why: "Each hit takes 2 hearts. 2 + 2 = 4, so 2 more hits finish the boss."
    },
    {
      id: "game-i3", theme: "game", skill: "implied", scene: "game-bridge",
      lines: ["Your teammate stops and says,", "\u201cI do not think that bridge is safe.\u201d"],
      question: "What is your teammate really saying?",
      choices: [
        { t: "Let\u2019s run across the bridge fast.", icon: "run" },
        { t: "Let\u2019s find another way to go.", icon: "left", ok: true },
        { t: "The bridge looks really cool.", icon: "star" }
      ],
      cue: "bridge is safe",
      hint: "Look at the bridge: boards are missing. \u201cI do not think it is safe\u201d is a polite way to say \u201clet\u2019s not cross.\u201d",
      why: "Your teammate did not say \u201cstop,\u201d but \u201cnot safe\u201d is a hint to find another way."
    },
    {
      id: "game-l3", theme: "game", skill: "logic", title: "Treasure Map",
      clues: [
        { label: "Map rule", pic: "note", text: "Walk 3 steps right, then 2 steps up." },
        { label: "Paths", pic: "paths", paths: [["Path A", "2 right, 2 up"], ["Path B", "3 right, 2 up"], ["Path C", "3 right, 3 up"]] }
      ],
      question: "Which path leads to the treasure?",
      choices: [
        { t: "Path A", icon: "gem" },
        { t: "Path B", icon: "gem", ok: true },
        { t: "Path C", icon: "gem" }
      ],
      key: [0, 1],
      hint: "The map says 3 steps right, then 2 steps up. Find the path with exactly those steps.",
      why: "Path B is 3 right and 2 up, exactly like the map. Path A goes only 2 right, and Path C goes 3 up."
    },

    /* ================= SPORTS ================= */
    {
      id: "sports-i1", theme: "sports", skill: "implied", scene: "sports-lead",
      lines: ["Your team is winning 21 to 20. Coach says,", "\u201cWe are up by one. Run the clock. No risky throws!\u201d"],
      question: "What does Coach really mean?",
      choices: [
        { t: "Play safe and keep the ball.", icon: "shield", ok: true },
        { t: "Throw the ball as far as you can.", icon: "football" },
        { t: "The game is already over.", icon: "trophy" }
      ],
      cue: "0:30",
      hint: "Look at the scoreboard: only 0:30 left, and your team is ahead. \u201cRun the clock\u201d means do not take chances.",
      why: "When you are winning with little time left, \u201crun the clock\u201d means play safe and keep the ball."
    },
    {
      id: "sports-l1", theme: "sports", skill: "logic", title: "Who Made the Playoffs?",
      clues: [
        { label: "League rule", pic: "note", text: "A team needs 8 or more wins to make the playoffs." },
        { label: "Wins", pic: "table", rows: [["Tigers", "9 wins"], ["Bears", "7 wins"], ["Hawks", "5 wins"]] }
      ],
      question: "Which team made the playoffs?",
      choices: [
        { t: "Tigers", icon: "trophy", ok: true },
        { t: "Bears", icon: "football" },
        { t: "Hawks", icon: "football" }
      ],
      key: [0, 1],
      hint: "The rule says 8 or more wins. Check each team: 9, 7, 5. Which one is 8 or more?",
      why: "Tigers have 9 wins, and 9 is more than 8. Bears (7) and Hawks (5) have fewer than 8."
    },
    {
      id: "sports-i2", theme: "sports", skill: "implied", scene: "sports-bench",
      lines: ["A player sits on the bench, breathing hard, and says,", "\u201cCoach, can I get some water?\u201d"],
      question: "What does the player really need?",
      choices: [
        { t: "A short rest and a drink.", icon: "water", ok: true },
        { t: "To go home right now.", icon: "home" },
        { t: "A new football.", icon: "football" }
      ],
      cue: "breathing hard",
      hint: "The player is breathing hard on the bench. Asking for water means the player is tired and thirsty.",
      why: "The player is tired and thirsty. Asking for water is a polite way to ask for a short break."
    },

    {
      id: "sports-l2", theme: "sports", skill: "logic", title: "Game Day Traffic",
      clues: [
        { label: "Tickets", pic: "ticket", text: "Game starts at 1:00." },
        { label: "Travel", pic: "clockpic", h: 12, m: 0, text: "The drive takes 45 minutes." },
        { label: "Plan", pic: "note", text: "You want to arrive 15 minutes early." }
      ],
      question: "What time should you leave home?",
      choices: [
        { t: "12:00", icon: "clock", ok: true },
        { t: "12:45", icon: "clock" },
        { t: "1:00", icon: "clock" }
      ],
      key: [0, 1, 2],
      hint: "You want to arrive at 12:45 (15 minutes before 1:00). The drive takes 45 minutes, so count back 45 minutes from 12:45.",
      why: "Arrive at 12:45. The drive is 45 minutes, so leave at 12:00."
    },
    {
      id: "sports-i3", theme: "sports", skill: "implied", scene: "sports-practice",
      lines: ["The coach blows the whistle and points to the gym.", "\u201cLightning! Practice moves inside today.\u201d"],
      question: "What should the team do?",
      choices: [
        { t: "Keep playing outside in the rain.", icon: "rain" },
        { t: "Go inside the gym.", icon: "home", ok: true },
        { t: "Go home and skip practice.", icon: "bus" }
      ],
      cue: "moves inside",
      hint: "Coach points to the gym and says \u201cmoves inside.\u201d Lightning is not safe outside.",
      why: "\u201cPractice moves inside\u201d means go into the gym, where it is safe from lightning."
    },
    {
      id: "sports-l3", theme: "sports", skill: "logic", title: "Final Score",
      clues: [
        { label: "Halftime", pic: "score", rows: [["Hawks", "10"], ["Wolves", "14"]] },
        { label: "Second half", pic: "note", text: "Hawks scored 12 more points. Wolves scored 3 more points." }
      ],
      question: "Who won the game?",
      choices: [
        { t: "Hawks", icon: "trophy", ok: true },
        { t: "Wolves", icon: "football" },
        { t: "It was a tie", icon: "tie" }
      ],
      key: [0, 1],
      hint: "Add the second-half points. Hawks: 10 + 12. Wolves: 14 + 3. Which total is bigger?",
      why: "Hawks: 10 + 12 = 22. Wolves: 14 + 3 = 17. 22 is more than 17, so the Hawks won."
    },

    /* ================= SCHOOL ================= */
    {
      id: "school-i1", theme: "school", skill: "implied", scene: "school-party",
      lines: ["Nikki holds up a party invitation and asks,", "\u201cAre you doing anything on Saturday?\u201d"],
      question: "What is Nikki really doing?",
      choices: [
        { t: "Asking about your homework.", icon: "book" },
        { t: "Getting ready to invite you to the party.", icon: "gift", ok: true },
        { t: "Telling you Saturday is cancelled.", icon: "no" }
      ],
      cue: "party invitation",
      hint: "Look at what Nikki is holding: a party invitation! Asking about Saturday is a hint.",
      why: "Nikki is holding an invitation and asking if you are free. She is about to invite you."
    },
    {
      id: "school-l1", theme: "school", skill: "logic", title: "Locker Note Mystery",
      clues: [
        { label: "Note in your locker", pic: "note", text: "Meet me where we eat lunch." },
        { label: "School map", pic: "map", rows: [["Library", "books"], ["Cafeteria", "food"], ["Gym", "sports"]] }
      ],
      question: "Where should you go?",
      choices: [
        { t: "Library", icon: "book" },
        { t: "Cafeteria", icon: "sandwich", ok: true },
        { t: "Gym", icon: "football" }
      ],
      key: [0, 1],
      hint: "The note says \u201cwhere we eat lunch.\u201d Look at the map: where do students eat lunch?",
      why: "Students eat lunch in the cafeteria, so that is where the note wants you to go."
    },
    {
      id: "school-i2", theme: "school", skill: "implied", scene: "school-notes",
      lines: ["Your classmate was absent yesterday. She asks,", "\u201cCould I see your notes from yesterday?\u201d"],
      question: "What does she really want?",
      choices: [
        { t: "She wants to borrow your notes to catch up.", icon: "book", ok: true },
        { t: "She wants to grade your notes.", icon: "pencil" },
        { t: "She wants you to throw your notes away.", icon: "no" }
      ],
      cue: "absent yesterday",
      hint: "She was absent yesterday, so she missed the class. \u201cCould I see\u2026\u201d is a polite way to ask to borrow.",
      why: "\u201cCould I see your notes?\u201d is a polite request to borrow them so she can catch up."
    },

    {
      id: "school-l2", theme: "school", skill: "logic", title: "Snow Day Clothes",
      clues: [
        { label: "Weather", pic: "snow", text: "It is 30\u00b0F and snowing." },
        { label: "Closet rule", pic: "note", text: "Under 40\u00b0F: wear a warm jacket." }
      ],
      question: "What should you wear outside?",
      choices: [
        { t: "Shorts and a T-shirt", icon: "shorts" },
        { t: "A warm jacket", icon: "jacket", ok: true },
        { t: "A swimsuit", icon: "water" }
      ],
      key: [0, 1],
      hint: "It is 30\u00b0F. The rule says under 40\u00b0F, wear a warm jacket. Is 30 under 40?",
      why: "30\u00b0F is under 40\u00b0F, so the rule says wear a warm jacket."
    },
    {
      id: "school-i3", theme: "school", skill: "implied", scene: "school-project",
      lines: ["Your friend sighs and says,", "\u201cI have not even started my project, and it is due Friday.\u201d"],
      question: "What does your friend really mean?",
      choices: [
        { t: "My project is already finished.", icon: "check" },
        { t: "I am worried and could use some help.", icon: "help", ok: true },
        { t: "I love doing projects.", icon: "star" }
      ],
      cue: "have not even started",
      hint: "Your friend sighs and says \u201chave not even started.\u201d That sounds worried, not happy.",
      why: "Sighing about an unfinished project is a hint that your friend is stressed and could use help."
    },
    {
      id: "school-l3", theme: "school", skill: "logic", title: "Movie Night Vote",
      clues: [
        { label: "Club rule", pic: "note", text: "The movie with the most votes wins." },
        { label: "Votes", pic: "votes", rows: [["Comic movie", 5], ["Space movie", 8], ["Animal movie", 3]] }
      ],
      question: "Which movie will the club watch?",
      choices: [
        { t: "Comic movie", icon: "book" },
        { t: "Space movie", icon: "movie", ok: true },
        { t: "Animal movie", icon: "movie" }
      ],
      key: [0, 1],
      hint: "Most votes wins. Compare 5, 8, and 3. Which number is the biggest?",
      why: "The space movie got 8 votes, more than 5 and more than 3, so it wins."
    }
  ];

  /* Two mini-quests per theme; each mixes implied + logic. */
  var QUESTS = [
    { id: "food-1", theme: "food", part: 1, items: ["food-i1", "food-l1", "food-i2"], sticker: "food-1" },
    { id: "food-2", theme: "food", part: 2, items: ["food-l2", "food-i3", "food-l3"], sticker: "food-2" },
    { id: "game-1", theme: "game", part: 1, items: ["game-i1", "game-l1", "game-i2"], sticker: "game-1" },
    { id: "game-2", theme: "game", part: 2, items: ["game-l2", "game-i3", "game-l3"], sticker: "game-2" },
    { id: "sports-1", theme: "sports", part: 1, items: ["sports-i1", "sports-l1", "sports-i2"], sticker: "sports-1" },
    { id: "sports-2", theme: "sports", part: 2, items: ["sports-l2", "sports-i3", "sports-l3"], sticker: "sports-2" },
    { id: "school-1", theme: "school", part: 1, items: ["school-i1", "school-l1", "school-i2"], sticker: "school-1" },
    { id: "school-2", theme: "school", part: 2, items: ["school-l2", "school-i3", "school-l3"], sticker: "school-2" }
  ];

  var STICKERS = [
    { id: "food-1", theme: "food", name: "Golden Waffle", fact: "Waffle irons press a grid pattern into the batter.", unlock: "Finish Food Quest 1" },
    { id: "food-2", theme: "food", name: "Pizza Slice", fact: "Pizza is often cut into 8 slices.", unlock: "Finish Food Quest 2" },
    { id: "food-3", theme: "food", name: "Diner Crown", fact: "You finished every Food & Diners quest!", unlock: "Finish both Food quests" },
    { id: "game-1", theme: "game", name: "Pro Controller", fact: "Co-op means playing together as a team.", unlock: "Finish Game Quest 1" },
    { id: "game-2", theme: "game", name: "Golden Key", fact: "In many games, keys open locked doors.", unlock: "Finish Game Quest 2" },
    { id: "game-3", theme: "game", name: "Pink Hero", fact: "You finished every Game World quest!", unlock: "Finish both Game quests" },
    { id: "sports-1", theme: "sports", name: "Game Ball", fact: "A football has laces to help players grip it.", unlock: "Finish Sports Quest 1" },
    { id: "sports-2", theme: "sports", name: "Champions Cup", fact: "Trophies are given to the winners.", unlock: "Finish Sports Quest 2" },
    { id: "sports-3", theme: "sports", name: "MVP Star", fact: "MVP means Most Valuable Player.", unlock: "Finish both Sports quests" },
    { id: "school-1", theme: "school", name: "Comic Book", fact: "Comics tell stories with pictures and speech bubbles.", unlock: "Finish School Quest 1" },
    { id: "school-2", theme: "school", name: "Big Pencil", fact: "Notes help you remember what happened in class.", unlock: "Finish School Quest 2" },
    { id: "school-3", theme: "school", name: "Cool Backpack", fact: "You finished every School & Friends quest!", unlock: "Finish both School quests" },
    { id: "master", theme: "all", name: "Master Crown", fact: "You finished all 8 quests. Amazing detective work!", unlock: "Finish all 8 quests" }
  ];

  window.CONTENT = { THEMES: THEMES, SCENARIOS: SCENARIOS, QUESTS: QUESTS, STICKERS: STICKERS };
})();
