// All note wording lives here, as plain data. Plain JS (not TS) so node:test can import it without a build.
// US English only. No pronoun may point back at {thing} (it can be plural: "the socks"), and no verb may take {thing}
// as its subject; {thing} only ever follows "for", "of" or a verb whose subject is "I".
// Placeholders: {name} (who it is to), {thing} (what they gave), {you} (your name).

export const RELATIONSHIPS = [
  { id: "grandparent", label: "Grandparent" },
  { id: "parent", label: "Parent" },
  { id: "sister", label: "Sister" },
  { id: "brother", label: "Brother" },
  { id: "inlaws", label: "In-laws" },
  { id: "auntuncle", label: "Aunt or uncle" },
  { id: "friend", label: "Friend" },
  { id: "colleague", label: "Colleague" },
  { id: "boss", label: "Boss" },
  { id: "teacher", label: "Teacher or mentor" },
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
  boss: { warm: ["Dear {name},", "Hello {name},", "Dear {name}, I hope you are well."], brief: ["Dear {name},", "Hello {name},", "Hi {name},"], playful: ["Hi {name}!", "Hello there, {name}!", "Hey {name}, quick note!"] },
  inlaws: { warm: ["Dear {name},", "Dear {name}, I hope you are well.", "Hello {name},"], brief: ["Dear {name},", "Hi {name},", "Hello {name},"], playful: ["Hi {name}!", "Hello, {name}!", "Hello again, {name}!"] },
};

export const OPENERS = {
  warm: [
    "Thank you so much for {thing}.",
    "I wanted to write and thank you from the heart for {thing}.",
    "Thank you for {thing}. I am still smiling.",
    "Receiving {thing} made my week.",
    "I am so grateful for {thing}.",
  ],
  brief: ["Thank you for {thing}.", "Thanks so much for {thing}.", "Thank you for {thing}, truly.", "Many thanks for {thing}.", "I really appreciate {thing}."],
  playful: [
    "I have to say it out loud: thank you for {thing}.",
    "Thank you for {thing}. You have outdone yourself.",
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
      "Your generosity let me choose something I truly wanted, and I am grateful for that kindness.",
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
      "Knowing you spent your time and skill making something just for me is what means the most to me.",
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
      "An experience is the kind of present that turns into a memory, and I expect to remember this one for a long time.",
      "You gave me something to look forward to and something to remember, which is a rare combination.",
      "Choosing an experience over another thing for the shelf was a wonderful idea.",
    ],
    playful: [
      "My calendar has never looked better.",
      "You have set a high bar for plans, and I intend to enjoy every minute.",
      "Memories beat clutter, and you clearly know it.",
    ],
    brief: ["I am looking forward to it.", "What a great idea."],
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
      "I cannot wait to find a quiet hour to start reading, and I will think of you when I do.",
      "Choosing something to read for me shows how well you know what I like.",
      "There is nothing better than a gift that promises hours of good company.",
    ],
    playful: [
      "My to-read pile is now taller, and I blame you entirely.",
      "I plan to read with a snack and absolutely no interruptions.",
      "You have given me a perfectly good reason to ignore my phone.",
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
      "You make the whole thing look easy, and I am taking notes.",
      "Consider yourself nominated for a medal, a parade, and at least one casserole.",
      "I owe you one, and I plan to pay up in snacks.",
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
      "I think of you often and treasure every visit, call, and memory we share.",
    ],
    playful: [
      "You remain the undefeated champion of grandparents, and I have the evidence.",
      "Your stories and your hugs are still unbeatable.",
      "I hope you know you are everyone's favorite, even if we are not supposed to say so.",
    ],
  },
  auntuncle: {
    warm: [
      "You have always had a way of making me feel special, and I am lucky to have you in my family.",
      "Thank you for being someone who shows up, pays attention, and remembers what matters to me.",
      "Family is better with you in it, and I hope we get more time together soon.",
    ],
    playful: [
      "You are the cool one in the family, and everyone knows it.",
      "Every family needs a favorite, and you have been in the running for years.",
      "I am adding you to my short list of people who just get it.",
    ],
  },
  parent: {
    warm: [
      "Everything you have done for me, big and small, is something I notice and never take for granted.",
      "I am so lucky to have you in my corner, today and every day.",
      "You have always put me first, and I hope you know how much I appreciate you.",
    ],
    playful: [
      "You are still winning at this parenting thing, and I am still taking notes.",
      "You are the reason I know what thoughtful looks like.",
      "I would like it noted that I turned out well, and you deserve most of the credit.",
    ],
  },
  friend: {
    warm: [
      "I am so glad you are in my life; you make ordinary days brighter.",
      "Good friends are rare, and you are one of the best things in my life.",
      "Thank you for being the kind of friend who remembers the little things.",
    ],
    playful: [
      "This is exactly why you are on my very short list of favorite humans.",
      "Our friendship keeps getting better, and I am taking all the credit for choosing so well.",
      "You are proof that the best people are also the best gift-givers.",
    ],
  },
  colleague: {
    warm: [
      "It is a pleasure to work with you, and your thoughtfulness makes our team a better place.",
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
      "You have helped me grow in ways I will carry with me for a long time.",
      "Thank you for your patience, your encouragement, and your belief in me.",
    ],
    playful: [
      "You have taught me so much that I am now sneakily doing homework you never assigned.",
      "Best mentor award goes to you; the trophy is invisible but heartfelt.",
      "I promise to use what you teach me for good, and mostly for good.",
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
      "You are the best brother I could have asked for, and I have checked.",
      "You make family gatherings ten times funnier, and I will deny saying this.",
      "Please enjoy this rare moment of me being nice to you.",
    ],
  },
  inlaws: {
    warm: [
      "Thank you for welcoming me into your family as if I had always been part of it.",
      "You made me feel at home from the start, and I do not take that for granted.",
      "I count myself lucky to have you as family.",
    ],
    playful: [
      "I won the family lottery, and you are the biggest part of the prize.",
      "You are the reason gatherings at your place are my favorite kind of chaos.",
      "I promise to keep making a good impression, as long as you keep giving such thoughtful gifts.",
    ],
  },
  boss: {
    warm: [
      "Your support and guidance have made this a better year for me and for the whole team.",
      "I admire the way you lead, with fairness and with care for the people around you.",
      "It means a great deal to work for someone who notices the effort behind the work.",
    ],
    playful: [
      "I now understand why people say a good boss is hard to find.",
      "Rest assured, I will keep making you look good, starting with this very polished note.",
      "You have set the bar for bosses, and the bar is somewhere near the ceiling.",
    ],
  },
};

// How the note ends. Three in warm and playful, two in brief.
export const CLOSINGS = {
  grandparent: {
    warm: [
      "I cannot wait to see you again and give you a big hug.",
      "Please take good care of yourself; I think of you every day.",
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
      "Thank you for always being in my corner, and I hope to see you soon.",
    ],
    playful: [
      "Let us plan the next family gathering so I can thank you in person, and eat more snacks.",
      "Save me a spot on the good couch next time.",
      "Please keep being the best part of every family photo.",
    ],
    brief: ["Hope to see you soon.", "Sending love to you and yours."],
  },
  parent: {
    warm: [
      "I love you, and I am grateful for you more than words can say.",
      "Thank you for everything, always; I hope we can spend time together soon.",
      "Wishing you rest and joy, and I will talk to you soon.",
    ],
    playful: [
      "Love you, and I promise to call more often.",
      "Consider this my pre-payment for all future requests for tech support.",
      "Dinner is on me next time, and I am not taking no for an answer.",
    ],
    brief: ["Love you.", "Thank you for everything."],
  },
  friend: {
    warm: [
      "Let us catch up soon; I miss our time together.",
      "Our friendship means the world to me, and I cannot wait for everything ahead.",
      "Thank you for being you, and I hope the season treats you well.",
    ],
    playful: [
      "The next round of coffee is on me, and I am bringing the good snacks.",
      "Consider this my official request for more adventures together.",
      "You are stuck with me, and I mean that in the best possible way.",
    ],
    brief: ["Let us catch up soon.", "So glad we are friends."],
  },
  colleague: {
    warm: [
      "I look forward to working together in the months ahead.",
      "Wishing you a restful break and a happy season with the people you love.",
      "Thank you again; it did not go unnoticed.",
    ],
    playful: [
      "I am in your debt, and I accept payment in coffee.",
      "Let the record show you are the nicest person on this team.",
      "I will try to match this kindness, starting with the next snack run.",
    ],
    brief: ["Looking forward to working together.", "Wishing you a happy season."],
  },
  teacher: {
    warm: [
      "I hope you have a restful break and know how much you are appreciated.",
      "I value everything you do, and I look forward to what we learn next.",
      "Thank you again for being such a steady, encouraging presence.",
    ],
    playful: [
      "I promise to turn everything in on time, or at least to feel really bad about it.",
      "Your patience deserves a trophy, a nap, and a very long break.",
      "I will do my best to earn this much kindness, but no pressure on the feedback.",
    ],
    brief: ["I appreciate all you do.", "Thank you for believing in me."],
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
      "I miss you, and I am looking forward to our next real conversation.",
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
      "I am so glad to be part of your family and look forward to seeing you soon.",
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
      "Thank you again; your thoughtfulness is a good reminder of why I enjoy working here.",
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
  grandparent: { warm: ["With all my love,", "Love always,"], brief: ["Love,", "With love,"], playful: ["Your favorite grandchild, probably,", "Hugs and more hugs,"] },
  auntuncle: { warm: ["With love,", "Gratefully,"], brief: ["Love,", "Thanks again,"], playful: ["Your biggest fan,", "Love and snacks,"] },
  parent: { warm: ["With all my love,", "Love always,"], brief: ["Love,", "Thank you again,"], playful: ["Your favorite kid (do not tell the others),", "Love you lots,"] },
  friend: { warm: ["With love,", "Always yours,"], brief: ["Thanks again,", "Your friend,"], playful: ["Your partner in crime,", "Yours, with snacks,"] },
  colleague: { warm: ["With appreciation,", "Gratefully,"], brief: ["Thanks again,", "Best,"], playful: ["Your favorite teammate,", "With gratitude and caffeine,"] },
  teacher: { warm: ["With gratitude,", "With sincere thanks,"], brief: ["Thank you,", "Gratefully,"], playful: ["Your grateful student,", "With thanks and good intentions,"] },
  sister: { warm: ["Love you always,", "Your sister,"], brief: ["Love,", "Your sister,"], playful: ["Your favorite sister, obviously,", "Love and sarcasm,"] },
  brother: { warm: ["With love,", "Your brother,"], brief: ["Love,", "Your brother,"], playful: ["Your favorite brother, obviously,", "Love and good-natured teasing,"] },
  inlaws: { warm: ["With love,", "Gratefully,"], brief: ["Love,", "Warmly,"], playful: ["Your favorite in-law, probably,", "With love and a clean plate,"] },
  boss: { warm: ["With appreciation,", "Sincerely,"], brief: ["Best,", "Sincerely,"], playful: ["Your grateful teammate,", "With thanks and a cheerful wave,"] },
};
