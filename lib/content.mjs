// All note wording lives here, as plain data. Plain JS (not TS) so node:test can import it without a build.
// US English only. No pronoun may point back at {thing} (it can be plural: "the socks"), and no verb may take {thing}
// as its subject; {thing} only ever follows "for", "of" or a verb whose subject is "I".
// Placeholders: {name} (who it is to), {thing} (what they gave), {you} (your name).

export const RELATIONSHIPS = [
  { id: "grandparent", label: "Grandparent", nameExample: "Grandma Rosa" },
  { id: "parent", label: "Parent", nameExample: "Mom" },
  { id: "sister", label: "Sister", nameExample: "Priya" },
  { id: "brother", label: "Brother", nameExample: "Marcus" },
  { id: "inlaws", label: "In-laws", nameExample: "Linda and Tom" },
  { id: "auntuncle", label: "Aunt or uncle", nameExample: "Aunt Carol" },
  { id: "friend", label: "Friend", nameExample: "Meera" },
  { id: "colleague", label: "Colleague", nameExample: "Dana" },
  { id: "boss", label: "Boss", nameExample: "Ms. Chen" },
  { id: "teacher", label: "Teacher or mentor", nameExample: "Mr. Alvarez" },
];

export const TONES = [
  { id: "warm", label: "Warm", hint: "heartfelt, a short paragraph or two" },
  { id: "brief", label: "Short and simple", hint: "three or four lines" },
  { id: "playful", label: "Playful", hint: "light and a little funny" },
];

// thing = what the note says they gave when you do not type one.
export const GIFT_TYPES = [
  { id: "item", label: "A thoughtful gift", thing: "your gift" },
  { id: "card", label: "Gift card or money", thing: "your gift" },
  { id: "handmade", label: "Something handmade or homemade", thing: "what you made for me" },
  { id: "experience", label: "An experience or tickets", thing: "the experience" },
  { id: "clothing", label: "Clothing or an accessory", thing: "your gift" },
  { id: "book", label: "A book or something to read", thing: "the book" },
  { id: "food", label: "Food, drink or treats", thing: "the treats" },
  { id: "help", label: "Your time, help or hospitality", thing: "your time and help" },
];

export const SALUTATIONS = {
  warm: ["Dear {name},", "Hello {name},", "Hi {name},"],
  brief: ["Hi {name},", "Dear {name},", "{name},"],
  playful: ["Hey {name}!", "Hi {name}!", "Hello, {name}!"],
};

// Relationships that greet differently from the default for their tone.
export const SALUTATION_OVERRIDES = {
  sister: { warm: ["Dear {name},", "Hi {name},", "Hello, {name},"], brief: ["Hi {name},", "{name},", "Hey {name},"], playful: ["Hey there, {name}!", "Hey {name}!", "Well hello, {name}!"] },
  brother: { warm: ["Dear {name},", "Hi {name},", "Hello, {name},"], brief: ["Hi {name},", "{name},", "Hey {name},"], playful: ["Hey there, {name}!", "Hey {name}!", "Well hello, {name}!"] },
  boss: { warm: ["Dear {name},", "Hello {name},", "Hello, {name},"], brief: ["Dear {name},", "Hello {name},", "Hi {name},"], playful: ["Hi {name}!", "Hello there, {name}!", "Hey {name}, quick note!"] },
  inlaws: { warm: ["Dear {name},", "Hello, {name},", "Hello {name},"], brief: ["Dear {name},", "Hi {name},", "Hello {name},"], playful: ["Hi {name}!", "Hello, {name}!", "Hello again, {name}!"] },
};

export const OPENERS = {
  warm: [
    "Thank you so much for {thing}.",
    "I wanted to write and thank you from the heart for {thing}.",
    "Thank you for {thing}; I have been smiling ever since.",
    "You made my week with {thing}.",
    "I am so grateful for {thing}.",
  ],
  brief: ["Thank you for {thing}.", "Thanks so much for {thing}.", "Thank you for {thing}, truly.", "Many thanks for {thing}.", "I was touched by {thing}."],
  playful: [
    "I have to say it out loud: thank you for {thing}.",
    "Thank you for {thing}. You outdid yourself.",
    "Big thanks for {thing}; you absolutely nailed it.",
    "A round of applause for {thing}, and a very real thank you.",
    "Breaking news: thank you for {thing}.",
  ],
};

// What the gift type adds. Three per type in warm and playful, two in brief.
export const GIFT_LINES = {
  item: {
    warm: [
      "You clearly put real thought into what you picked for me, and that care means more than you might know.",
      "It was the kind of gift that makes a person feel seen, and I will think of you whenever I use what you gave me.",
      "Choosing something that suits me so well takes attention, and I noticed.",
    ],
    playful: [
      "You have a real talent for choosing, and I plan to take full credit for knowing you.",
      "I am not saying you are the best at this, but I am also not saying you are not.",
      "I would like to formally request more of your taste in my life.",
    ],
    brief: ["It was a thoughtful pick.", "You chose well."],
  },
  card: {
    warm: [
      "Your generosity let me choose something I truly wanted, and that kindness is not lost on me.",
      "Being trusted to pick for myself felt thoughtful in its own way, and I will enjoy every bit of it.",
      "I plan to put your gift toward something special, and I will think of you when I do.",
    ],
    playful: [
      "My shopping list is now dangerously well funded.",
      "Rest assured, I will spend wisely, or at least happily.",
      "Shopping with a little extra room in the budget is my new favorite hobby.",
    ],
    brief: ["I will make good use of your generosity.", "That was so kind of you."],
  },
  handmade: {
    warm: [
      "Knowing you spent your time and skill making something just for me is what matters most to me.",
      "Nothing from a store could match the thought and effort of something made by hand.",
      "I can tell how much of yourself went into the making, and I will keep that close.",
    ],
    playful: [
      "Your talent is showing, and frankly the rest of us are a little jealous.",
      "I would like to apply to be the president of your fan club.",
      "Store-bought never stood a chance.",
    ],
    brief: ["Something handmade means a great deal.", "Your talent made my day."],
  },
  experience: {
    warm: [
      "An experience turns into a memory, and I expect to remember this one for years.",
      "You gave me something to look forward to and something to remember, which is a rare combination.",
      "Choosing an experience over another thing for the shelf was a wonderful idea.",
    ],
    playful: [
      "My calendar has never looked better.",
      "The bar for plans is now high, and I will enjoy every minute.",
      "Memories beat clutter, and you clearly know it.",
    ],
    brief: ["A day to look forward to.", "What a great idea."],
  },
  clothing: {
    warm: [
      "You picked something that suits me so well, and I felt wonderful the first time I wore what you gave me.",
      "The style and the fit are just right, which tells me how well you know me.",
      "I will be wearing your gift often, and I will think of you each time.",
    ],
    playful: [
      "I now have a new go-to outfit, and I am accepting compliments on your behalf.",
      "My wardrobe has never had a better stylist than you.",
      "Fashion is my love language now, and apparently yours too.",
    ],
    brief: ["The style and fit are just right.", "I will wear your gift often."],
  },
  book: {
    warm: [
      "A quiet hour to start reading is now on my calendar, and I will think of you when I do.",
      "Choosing something to read for me shows how well you know what I like.",
      "There is nothing better than a gift that promises hours of good company.",
    ],
    playful: [
      "My to-read pile is now taller, and I blame you entirely.",
      "I plan to read with a hot drink and absolutely no interruptions.",
      "A perfectly good reason to ignore my phone, courtesy of you.",
    ],
    brief: ["I am looking forward to reading.", "Good books make good company."],
  },
  food: {
    warm: [
      "Sharing good food is one of life's simple pleasures, and yours made my table feel like a celebration.",
      "Each taste reminded me how thoughtful you are.",
      "I savored every bite and sip, and so did everyone who got a taste.",
    ],
    playful: [
      "I would say I shared, but let us call it generous portion control.",
      "Calories do not count when the treats are gifts; that is science, probably.",
      "My snack shelf has never been this happy.",
    ],
    brief: ["Everything was delicious.", "A real treat."],
  },
  help: {
    warm: [
      "Giving your time is one of the most generous gifts there is, and I do not take it lightly.",
      "You showed up when it counted, and I will not forget that.",
      "Your kindness made things so much easier, and I am truly thankful.",
    ],
    playful: [
      "The whole thing looked easy with you around, and I am taking notes.",
      "Consider yourself nominated for a medal, a parade, and at least one casserole.",
      "I owe you one, and I plan to pay up in baked goods.",
    ],
    brief: ["I could not have managed without you.", "You went above and beyond."],
  },
};

// What the relationship adds. Warm and playful only (the short tone leaves it out).
export const RELATIONSHIP_LINES = {
  grandparent: {
    warm: [
      "You have always made our family feel loved, and your generosity is one more way you show it.",
      "Having you in my life is a gift in itself, and the stories and wisdom you share mean the world to me.",
      "I treasure every visit, call, and memory we share.",
    ],
    playful: [
      "You remain the undefeated champion of grandparents, and I have the evidence.",
      "Your advice is still the finest I have ever received.",
      "I hope you know you are everyone's favorite, even if we are not supposed to say so.",
    ],
  },
  auntuncle: {
    warm: [
      "You have always had a way of making me feel special, and I am lucky to have you in my family.",
      "You are someone who shows up, pays attention, and remembers what matters to me.",
      "Family is better with you in it, and I hope we get more time together soon.",
    ],
    playful: [
      "You are the cool one in the family, and everyone knows it.",
      "Every family needs a favorite, and you have been in the running for years.",
      "You are now on my short list of people who just get it.",
    ],
  },
  parent: {
    warm: [
      "Everything you have done for me, big and small, is something I notice and never take for granted.",
      "You are in my corner today and every day, and I am lucky for it.",
      "You have always put me first, and I hope you know how much I appreciate you.",
    ],
    playful: [
      "You are still winning at this parenting thing, and I am still taking notes.",
      "You are the reason I know what thoughtful looks like.",
      "Let it be noted that I turned out well, and you deserve most of the praise.",
    ],
  },
  friend: {
    warm: [
      "Your place in my life makes ordinary days brighter, and I am glad of it.",
      "Good friends are rare, and you are one of the best things in my life.",
      "You are the kind of friend who remembers the little things.",
    ],
    playful: [
      "This is exactly why you are on my very short list of favorite humans.",
      "Our friendship keeps getting better, and I have a theory that it is mostly because of you.",
      "You are proof that the best people are also the best gift-givers.",
    ],
  },
  colleague: {
    warm: [
      "Working with you is a pleasure, and your thoughtfulness makes our team a better place.",
      "I appreciate your support throughout the year more than I usually say.",
      "Working alongside someone so generous makes every project easier.",
    ],
    playful: [
      "Our team now has a new gold standard for good deeds.",
      "You are my favorite person to share a project with.",
      "The rest of the office can stop trying; you win this round of being nice.",
    ],
  },
  teacher: {
    warm: [
      "Your guidance has made a real difference, and what you have taught me stays with me.",
      "You have helped me grow in ways that will stay with me for a long time.",
      "Your patience, your encouragement, and your belief in me are what I will remember.",
    ],
    playful: [
      "Your lessons have stuck so well that I am now sneakily doing homework you never assigned.",
      "Best mentor award goes to you, with my sincere applause.",
      "I will use what you teach me wisely, with only the occasional bit of mischief.",
    ],
  },
  sister: {
    warm: [
      "Having a sister like you means I never have to go through anything alone, and I do not say it often enough.",
      "You have been my first friend and my biggest cheerleader for as long as I can remember.",
      "No one knows me quite like you do, and I am lucky that you are mine.",
    ],
    playful: [
      "I know I am supposed to pretend I do not have favorites, but you win.",
      "Having you as a sister is the best deal I ever got, and no returns are accepted.",
      "You still know exactly which buttons to push, and somehow I love you anyway.",
    ],
  },
  brother: {
    warm: [
      "Having a brother like you means I always have someone in my corner, and I do not say it often enough.",
      "You have been my first friend and my toughest critic, and I would not trade either.",
      "You have a way of knowing what I need before I say it, and I am lucky to call you my brother.",
    ],
    playful: [
      "You are the best brother I could have asked for, and that is on the record.",
      "You make family gatherings ten times funnier, and I will deny saying this.",
      "Please enjoy this rare moment of me being nice to you.",
    ],
  },
  inlaws: {
    warm: [
      "Your family took me in as if I had always been part of it.",
      "I felt at home from the start, and I will always remember that.",
      "I count myself lucky to have you as family.",
    ],
    playful: [
      "I won the family lottery, and you are the biggest part of the prize.",
      "You are the reason gatherings at your place are my favorite kind of chaos.",
      "I intend to keep making a good impression, as long as you keep giving such thoughtful gifts.",
    ],
  },
  boss: {
    warm: [
      "Your support and guidance have made this a better year for me and for the whole team.",
      "I admire the way you lead, with fairness and with care for the people around you.",
      "It means a great deal to work for someone who notices the effort behind the work.",
    ],
    playful: [
      "That explains why people say a good boss is hard to find.",
      "I will keep making you look good, starting with this very polished note.",
      "As bosses go, you are the standard everyone else is measured against.",
    ],
  },
};

// How the note ends. Three in warm and playful, two in brief.
export const CLOSINGS = {
  grandparent: {
    warm: [
      "I cannot wait to see you again and give you a big hug.",
      "Please take good care of yourself; you are always in my thoughts.",
      "Wishing you comfort, good health, and many happy moments in the days ahead.",
    ],
    playful: [
      "Save me a seat at the table, and maybe a second helping of your stories.",
      "Expect a very long hug at the next visit; there is no way around it.",
      "Please do not change a thing. I mean it.",
    ],
    brief: ["Thinking of you and sending love.", "I cannot wait to see you."],
  },
  auntuncle: {
    warm: [
      "I hope we can catch up soon, because I always leave our visits feeling lighter.",
      "Wishing you and everyone at home a peaceful, happy season.",
      "I hope to see you soon, since you are always in my corner.",
    ],
    playful: [
      "Let us plan the next family gathering so I can thank you in person, and eat well.",
      "Save me a spot on the good couch next time.",
      "Please keep being the best part of every family photo.",
    ],
    brief: ["Hope to see you soon.", "Sending love to you and yours."],
  },
  parent: {
    warm: [
      "I love you, and I am grateful for you more than words can say.",
      "You do so much, always; I hope we can spend time together soon.",
      "Wishing you rest and joy, and I will talk to you soon.",
    ],
    playful: [
      "Love you, and I promise to call more often.",
      "Consider this my pre-payment for all future requests for tech support.",
      "Dinner is on me next time, and I am not taking no for an answer.",
    ],
    brief: ["Love you.", "You mean everything to me."],
  },
  friend: {
    warm: [
      "Let us catch up soon; I miss our time together.",
      "Our friendship means the world to me, and I cannot wait for everything ahead.",
      "I hope the season treats you well, and that the people around you know how much you matter.",
    ],
    playful: [
      "The next round of coffee is on me, and I will pick the place.",
      "Consider this my official request for more adventures together.",
      "You are stuck with me, and I mean that in the best possible way.",
    ],
    brief: ["Let us catch up soon.", "So glad we are friends."],
  },
  colleague: {
    warm: [
      "I look forward to working together in the months ahead.",
      "Wishing you a restful break and a happy season with the people you love.",
      "Your gesture did not go unnoticed.",
    ],
    playful: [
      "Consider me in your debt; I accept payment in coffee.",
      "Let the record show you are the nicest person on this team.",
      "I will try to match this kindness, starting with the next team lunch.",
    ],
    brief: ["Looking forward to working together.", "Wishing you a happy season."],
  },
  teacher: {
    warm: [
      "I hope you have a restful break and know how much you are appreciated.",
      "I value everything you do, and I look forward to what we learn next.",
      "You are such a steady, encouraging presence, and I am lucky to learn from you.",
    ],
    playful: [
      "I promise to turn everything in on time, or at least to feel really bad about it.",
      "Your patience deserves a trophy, a nap, and a very long break.",
      "I intend to earn this much kindness, but no pressure on the feedback.",
    ],
    brief: ["I appreciate all you do.", "Your belief in me counts."],
  },
  sister: {
    warm: [
      "I miss you and cannot wait for our next long talk.",
      "Call me soon so we can catch up on everything.",
      "Wishing you a peaceful, happy season; I love you more than I say.",
    ],
    playful: [
      "I will return the favor, and also borrow your sweater.",
      "Reply soon, or I will tell everyone about the thing from our childhood.",
      "Please do not tell anyone I said something this nice.",
    ],
    brief: ["Love you, sis.", "Talk soon."],
  },
  brother: {
    warm: [
      "I miss you, and our next real conversation cannot come soon enough.",
      "Let us find a day soon to get together; it has been too long.",
      "Wishing you a peaceful, happy season, and know that I am proud of you.",
    ],
    playful: [
      "Next game night I will go easy on you, just this once.",
      "Text me back, or I will bring up the story from our childhood.",
      "I will pretend I never wrote this, so there is no need to mention it.",
    ],
    brief: ["Love you, bro.", "Catch you soon."],
  },
  inlaws: {
    warm: [
      "I look forward to seeing you soon and catching up on everything.",
      "Please give everyone my love, and know that you are in my thoughts.",
      "Wishing you a happy, healthy season with the people you love.",
    ],
    playful: [
      "I will do the dishes next time, and I mean it.",
      "Save me a seat at the family table, preferably near the dessert.",
      "I promise to keep earning my spot at the table.",
    ],
    brief: ["Sending love to the whole family.", "Looking forward to seeing you soon."],
  },
  boss: {
    warm: [
      "I look forward to everything we will build together in the year ahead.",
      "Wishing you and your family a restful, happy break.",
      "Your thoughtfulness is a good reminder of why I enjoy working here.",
    ],
    playful: [
      "I promise to answer your next email quickly, or at least before lunch.",
      "I will not bring this up at my next review, I promise.",
      "Next meeting, I will bring the donuts.",
    ],
    brief: ["I appreciate your support.", "Wishing you a good break."],
  },
};

export const SIGNOFFS = {
  grandparent: { warm: ["With all my love,", "Love always,"], brief: ["Always,", "Warmly,"], playful: ["Your favorite grandchild, probably,", "Love and a big squeeze,"] },
  auntuncle: { warm: ["With love,", "Gratefully,"], brief: ["Yours,", "Warmly,"], playful: ["Your biggest fan,", "Love and laughs,"] },
  parent: { warm: ["With all my love,", "Love always,"], brief: ["Always,", "Yours,"], playful: ["Your favorite kid (do not tell the others),", "Love you lots,"] },
  friend: { warm: ["With love,", "Always yours,"], brief: ["Take care,", "Your friend,"], playful: ["Your partner in crime,", "Yours truly,"] },
  colleague: { warm: ["With appreciation,", "Gratefully,"], brief: ["All the best,", "Best,"], playful: ["Your favorite teammate,", "With gratitude and caffeine,"] },
  teacher: { warm: ["With gratitude,", "With sincere thanks,"], brief: ["Sincerely,", "Gratefully,"], playful: ["Your grateful student,", "With thanks and good intentions,"] },
  sister: { warm: ["Love you always,", "Your sister,"], brief: ["Always,", "Your sister,"], playful: ["Your favorite sister, obviously,", "Love and sarcasm,"] },
  brother: { warm: ["With love,", "Your brother,"], brief: ["Always,", "Your brother,"], playful: ["Your favorite brother, obviously,", "Love and good-natured teasing,"] },
  inlaws: { warm: ["With love,", "Gratefully,"], brief: ["Yours,", "Warmly,"], playful: ["Your favorite in-law, probably,", "With love and a clean plate,"] },
  boss: { warm: ["With appreciation,", "Sincerely,"], brief: ["Best,", "Sincerely,"], playful: ["Your grateful teammate,", "With thanks and a cheerful wave,"] },
};

export const OCCASIONS = [
  { id: "none", label: "None" },
  { id: "birthday", label: "Birthday" },
  { id: "holiday", label: "Holiday or Christmas" },
  { id: "hanukkah", label: "Hanukkah" },
  { id: "kwanzaa", label: "Kwanzaa" },
  { id: "diwali", label: "Diwali or Festival of Lights" },
  { id: "wedding", label: "Wedding" },
  { id: "graduation", label: "Graduation" },
  { id: "newbaby", label: "New baby" },
  { id: "anniversary", label: "Anniversary" },
  { id: "housewarming", label: "Housewarming" },
  { id: "justbecause", label: "Just because" },
];

// One extra line placed right after the opener. Three in warm and playful, two in brief. "None" adds nothing.
// Religious and cultural occasions stay sincere even in the playful tone: light, never a joke about the observance.
export const OCCASION_LINES = {
  birthday: {
    warm: [
      "You made my birthday feel wonderful, and being remembered by you was the best part.",
      "It was a lovely way to start another year.",
      "Birthdays are better when someone cares this much.",
    ],
    playful: [
      "Another year older, and you made it a lot more fun.",
      "My birthday had one job, and you helped it do that job perfectly.",
      "A year older and much happier, thanks to you.",
    ],
    brief: ["It made my birthday.", "Best birthday surprise."],
  },
  holiday: {
    warm: [
      "The holiday season is brighter with you in it, and that kindness will last long after the decorations come down.",
      "It is a joy to be remembered at this time of year.",
      "The holidays are about people, and you are one of mine.",
    ],
    playful: [
      "You have just landed on the nice list, and I am the one who wrote it.",
      "The season just got merrier, and I am not even done with the cookies.",
      "Cheers to you, the brightest part of the holidays.",
    ],
    brief: ["Happy holidays.", "The holidays are brighter with you."],
  },
  hanukkah: {
    warm: [
      "You added even more light to this Hanukkah.",
      "Hanukkah is about light and togetherness, and you brought both.",
      "May your Hanukkah be filled with light, warmth, and good company.",
    ],
    playful: [
      "Eight nights of light, and the brightest part was hearing from you.",
      "A happy Hanukkah indeed, and you helped make it one.",
      "If there were a latke award for caring, it would be yours.",
    ],
    brief: ["Happy Hanukkah.", "A bright Hanukkah to you."],
  },
  kwanzaa: {
    warm: [
      "Kwanzaa is a time to honor community and family, and your kindness reflects that spirit.",
      "Your caring way of sharing in Kwanzaa touched me.",
      "May the seven days of Kwanzaa bring you joy, unity, and purpose.",
    ],
    playful: [
      "Kwanzaa spirit achieved: you made the whole gathering warmer.",
      "You brought community spirit to Kwanzaa, and I am honored.",
      "Good company, good conversation, and good cheer: you are a Kwanzaa triple threat.",
    ],
    brief: ["Happy Kwanzaa.", "Wishing you a joyful Kwanzaa."],
  },
  diwali: {
    warm: [
      "Diwali is a festival of light and new beginnings, and your kindness made it shine brighter.",
      "May your festival be filled with light, sweetness, and good company.",
      "Sharing the joy of this festival of lights with me was a real pleasure.",
    ],
    playful: [
      "My home is full of lights, and you are the brightest one in it.",
      "Between the lights and the sweets, you made this a very good festival.",
      "Dazzling lights, dazzling company: you are why this time of year shines.",
    ],
    brief: ["Happy Diwali.", "A bright festival to you."],
  },
  wedding: {
    warm: [
      "Hearing from you made the wedding feel even more memorable.",
      "Being remembered at a time like this touched me deeply.",
      "A wedding is a big step, and your kindness made it feel even brighter.",
    ],
    playful: [
      "The wedding had many highlights, and hearing from you made the list.",
      "Weddings are full of surprises, and your gesture was a highlight.",
      "Cake, speeches, and a lovely gesture from you: the wedding had it all.",
    ],
    brief: ["You made the wedding brighter.", "A lovely gesture for the wedding."],
  },
  graduation: {
    warm: [
      "The support you gave along the way helped make this graduation possible.",
      "Celebrating this milestone with you made it even sweeter.",
      "As I start the next chapter, I will carry your encouragement with me.",
    ],
    playful: [
      "I have a diploma, a tassel, and now a very nice surprise thanks to you.",
      "Turns out the best thing about finishing school is who shows up, and you proved it.",
      "Time to start the next chapter, and I am starting it with a smile thanks to you.",
    ],
    brief: ["It meant a lot on my graduation.", "A great way to mark the day."],
  },
  newbaby: {
    warm: [
      "The arrival of the baby felt even more joyful because of your kindness.",
      "It is a busy, happy time, and being remembered by you was a bright spot.",
      "The baby has so many people to love already, and you are one of them.",
    ],
    playful: [
      "The baby has not learned to say thank you yet, so I am saying it first.",
      "Sleep is a distant memory, but kindness like yours makes the days brighter.",
      "The newest arrival already has excellent taste in people.",
    ],
    brief: ["The baby is lucky to have you.", "A lovely welcome for the little one."],
  },
  anniversary: {
    warm: [
      "Being remembered on an anniversary made the day feel even more meaningful.",
      "Another year, and your kindness made it even better.",
      "It is a joy to be remembered on a day that matters so much.",
    ],
    playful: [
      "Another year gone by, and you made it more fun.",
      "Anniversaries are better with thoughtful people around, and you proved it.",
      "Cheers to another year, and to you for making it brighter.",
    ],
    brief: ["It made the anniversary brighter.", "A lovely way to mark the day."],
  },
  housewarming: {
    warm: [
      "You helped make the new house feel like a home.",
      "You made the new place feel warm and welcoming.",
      "It is a joy to start filling the new home with happy memories, and yours are among the first.",
    ],
    playful: [
      "The boxes are almost unpacked, and the new place already feels like home.",
      "The new place has everything now except a spare room for guests like you.",
      "Home sweet home just got sweeter.",
    ],
    brief: ["The new home feels warmer.", "A perfect welcome to the new place."],
  },
  justbecause: {
    warm: [
      "It was such a lovely surprise, and it came at just the right time.",
      "You did not need a reason, and that is exactly what makes it matter.",
      "A surprise for no reason at all is the best kind.",
    ],
    playful: [
      "No occasion, no birthday, no excuse: just you being wonderful.",
      "Surprises like this are welcome any day of the year.",
      "A surprise for no reason beats any reason I can think of.",
    ],
    brief: ["What a lovely surprise.", "Just what I needed today."],
  },
};

// Where the relationship settles whose event it is, the line can say so. In-laws exist because of the wedding,
// so those lines speak as the new family member. Everything else stays neutral ("the wedding", "the baby").
const NEUTRAL_ANNIVERSARY = {
  warm: [
    "Being remembered on the anniversary made the day feel more meaningful.",
    "Another milestone, and hearing from you made it even better.",
    "It is a joy to be remembered on a day that matters, and you made it count.",
  ],
  playful: [
    "Another milestone reached, and you made it more fun.",
    "Anniversaries are better with thoughtful people around, and you proved it.",
    "Cheers to the milestone, and to you for making it brighter.",
  ],
  brief: ["It made the milestone brighter.", "A lovely way to mark the day."],
};

export const OCCASION_BY_RELATIONSHIP = {
  anniversary: {
    // A boss or colleague may mean a wedding anniversary or a work anniversary, so these lines fit both and name neither.
    boss: NEUTRAL_ANNIVERSARY,
    colleague: NEUTRAL_ANNIVERSARY,
  },
  wedding: {
    inlaws: {
      warm: [
        "Becoming part of your family through the wedding is a joy, and your warmth makes it even better.",
        "You welcomed me into the family with open arms, and your warmth around the wedding made me feel it all over again.",
        "Gaining a new family on the wedding day is something I will always be grateful for, and you are a big part of it.",
      ],
      playful: [
        "I married into a wonderful family, and you prove it again and again.",
        "The wedding gave me a new family, and I am pleased to report that the in-laws are the highlight.",
        "I have only been in the family a short while, and you are already spoiling me.",
      ],
      brief: ["Welcomed into the family so warmly.", "Happy to be part of the family."],
    },
  },
};

// Closings that talk about the season or a break only fit holiday-style occasions. For a wedding, a baby, a birthday and
// the like they are left out. (With no occasion the pool is untouched, so notes without an occasion never change.)
export const SEASONAL_OCCASIONS = ["holiday", "hanukkah", "kwanzaa", "diwali"];
export const SEASONAL_WORDS = /\b(seasons?|breaks?|holidays?|new year)\b/i;
