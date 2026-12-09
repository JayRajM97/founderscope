import type { Mood } from "./advisors";
import type { AspectName } from "./zodiac";

/*
 * All the words the daily forecast is built from.
 *
 * The engine walks through each list one step per day (see `rotate` in reading.ts), so a sign never
 * sees the same line two days running, and only sees it again once the whole list has gone by.
 * Longer lists = more variety. Keep the voice warm, plain and a little wry.
 */

/** Opening paragraph: what the day's mood means. ~10 per mood. */
export const MOOD_TEXT: Record<Mood, string[]> = {
  caution: [
    "Go gently today. It isn't a day for big risks, bold pivots or signing anything you can't take back, and that's okay.",
    "Today asks you to double-check before you commit. Re-read the contract, run the numbers one more time and let the big bet wait a day or two.",
    "Today is better for protecting what's working than for chasing what might. Holding steady is a real choice, not a lack of ambition.",
    "Something about today says measure twice. The idea can still be bold; the execution just needs a seatbelt.",
    "If a decision feels rushed today, it probably is. Nobody serious will mind if you take until tomorrow to answer.",
    "Today is a good day to be the calm one in the room. When everyone else is reacting, your patience is the advantage.",
    "Think of today as maintenance day for your future self. Back things up, write things down, read the fine print.",
    "Small mistakes travel further than usual today. Slow down on the details: the email recipient, the decimal point, the deploy button.",
    "There's no prize for being first to the wrong answer. Let today be a day of fewer, better-checked moves.",
    "Today rewards a little healthy suspicion. If an offer looks too good or a plan looks too easy, poke at it before you lean on it.",
  ],
  opportunity: [
    "Keep your eyes open today. Something small and unexpected could turn out to matter: an intro, a side conversation, an odd request you'd normally ignore.",
    "Good things may arrive quietly today. A cold email, a half-formed idea, a chat in the hallway after a meeting. Notice them, and follow up.",
    "Leave a little room in your day. Chances need somewhere to land, and a calendar packed wall to wall doesn't give them one.",
    "Today favours the curious. Ask the question you think is too basic; it's often the one that opens the door.",
    "Luck today looks like timing. The person you happen to message, the link you happen to click. Say yes a little more than usual.",
    "An idea you dismissed a while ago might look different today. Dust it off and give it five honest minutes.",
    "Today is good for planting seeds. Not every one will grow, but you can't harvest what you never put in the ground.",
    "Someone near you has something you need, and probably doesn't know it. Mention what you're working on; let the world help.",
    "Today's openings are small and easy to miss. A reply-all you can answer, a problem nobody owns, a meeting with a spare seat.",
    "The door is ajar today, not wide open. A light push is all it takes, so don't wait for someone to hold it for you.",
  ],
  go: [
    "This is a good day to push the ambitious thing forward. Things should move more easily than usual, so trust the momentum.",
    "Whatever you've been sitting on, today is a good day to let it out. Ship it, pitch it, ask for it. The worst case is smaller than it feels.",
    "Things flow today, so aim a little higher than feels comfortable. You're more ready than you think.",
    "Green light. The thing you keep scheduling for 'next week' would fit nicely into today.",
    "Today has a tailwind. Use it on the task you've been dreading; it'll never feel lighter than this.",
    "Momentum is cheap today and expensive tomorrow. Start before you feel ready, then keep going.",
    "Today rewards a bias for action. Make the call, send the draft, merge the branch. You can tidy up later.",
    "Your confidence is earned today, so let it show. Pitch the bigger version of the idea, not the safe one.",
    "There's energy in the air today. Point it at one meaningful launch rather than ten small tweaks.",
    "If there was ever a day to stop polishing and start shipping, it's this one. Real feedback beats imagined perfection.",
  ],
  focus: [
    "Today rewards going deep. Pick the one thing that matters most and give it your full attention, even if everything else has to wait.",
    "Depth beats breadth today. Close the tabs, mute the group chats and sit with one problem long enough for it to give way.",
    "Your focus is strong today. Spend it on the work only you can do, and let the rest be someone else's problem for a few hours.",
    "Today is a maker's day. Protect a long, quiet stretch and you'll get more done than in a week of half-attention.",
    "The hard problem you've been circling is ready to crack today. It needs a few uninterrupted hours, not a few clever minutes.",
    "Say no to something today so you can say a proper yes to the thing that matters. Focus is mostly subtraction.",
    "Today is good for craft. Do one piece of work so well that you'd happily put your name on it.",
    "Your brain wants a single thread today. Give it one and it'll surprise you; give it twelve and it'll sulk.",
    "Everything is a little quieter in your head today. Use the calm for the deep work you keep postponing.",
    "Today's best move is the boring one: sit down, start, and don't get up until the thing is meaningfully better.",
  ],
  people: [
    "Today goes better with other people: a co-founder, a customer, a friend, or the person you keep meaning to call. You don't have to figure it all out on your own.",
    "Don't carry it alone today. Ask for help, pair up on the hard problem or just talk it through with someone you trust. A second brain will get you there faster.",
    "Today is a day for relationships. Listen more than you pitch, and ask one more question than feels natural. People will tell you what you need to hear.",
    "The answer you're looking for today is probably in someone else's head. Go and ask for it.",
    "Today is good for repairing and building bridges. A thank-you, an apology, or a simple check-in goes further than usual.",
    "Talk to a customer today, even for ten minutes. You'll learn more than from a week of guessing.",
    "Today rewards generosity. Make the intro, share the credit, review the doc someone's nervous about.",
    "Your team needs you more as a person than as a manager today. Notice who's quiet and find out why.",
    "Today, a good conversation beats a good plan. Get the right people in a room, or a call, and let ideas collide.",
    "Someone you admire is more reachable than you think. Today is a fine day to send the message.",
  ],
  reset: [
    "Today might feel a little off. Not bad, just slightly out of step. It's a better day for adjusting than for speeding up.",
    "Something wants adjusting. Step back, question one assumption you've stopped noticing and come back sharper tomorrow.",
    "The signals are mixed today, and that's fine. Use the time to tidy up, rethink and let go of something that no longer fits.",
    "Today is a good day to look back before you look forward. What worked last month, and what quietly didn't?",
    "If you feel stuck today, that's information, not failure. Change the angle rather than pushing harder at the same wall.",
    "Today is for sharpening the axe. Fix the process, update the plan, delete the stuff that's slowing everyone down.",
    "Give yourself permission to change your mind today. Updating a plan is how good plans stay good.",
    "Today favours small course corrections over big announcements. A few degrees now saves miles later.",
    "Rest counts as work today. A walk, an early night, a slow morning might be the most productive thing you do.",
    "Today is a good day to finish things rather than start them. Close the loops that keep tugging at your attention.",
  ],
};

/**
 * Your sign's personality, finishing the sentence "You're a Gemini, so you ...".
 * Four per sign, in sign order (Aries first).
 */
export const SIGN_TRAITS: string[][] = [
  [
    "start ten things before breakfast and finish the one that matters",
    "would rather say sorry later than ask permission now",
    "treat every blank page as a starting gun",
    "get bored the moment something is merely fine",
  ],
  [
    "would rather compound slowly than chase the hype cycle",
    "build things that are still standing when the trend has passed",
    "can outlast almost anyone once you've decided something is worth it",
    "trust what you can touch, measure and ship",
  ],
  [
    "have 41 tabs open and a theory about each one",
    "can explain your product five different ways to five different people",
    "learn a new field over a weekend, just to see",
    "turn every conversation into three new ideas",
  ],
  [
    "protect your team like it's family and your runway like it's sacred",
    "remember everyone's birthday and every customer's quirks",
    "build companies people genuinely like working at",
    "can sense a mood in a room before anyone says a word",
  ],
  [
    "were born for the demo-day stage",
    "make people believe in the thing before it exists",
    "lead from the front and celebrate other people's wins loudly",
    "would rather do something memorable than something safe",
  ],
  [
    "notice the misaligned pixel nobody else can see",
    "write the docs other people pretend they read",
    "turn chaos into a checklist without breaking a sweat",
    "quietly fix the thing everyone else complains about",
  ],
  [
    "can close a deal that leaves both sides feeling like they won",
    "see both sides of every argument, sometimes at once",
    "care how things look, and you're right to",
    "keep the peace without losing the plot",
  ],
  [
    "build in stealth and reveal it when it's already working",
    "can tell when someone is bluffing from across the table",
    "go all in or not at all",
    "dig until you hit the real reason, not the polite one",
  ],
  [
    "pitch the ten-year vision before anyone asks for it",
    "would rather explore a new market than defend an old one",
    "keep everyone's spirits up when the plan falls apart",
    "say the honest thing out loud, sometimes a bit too out loud",
  ],
  [
    "treat every quarter like a board meeting, even the fun ones",
    "climb slowly and never look down",
    "turn big goals into boring, reliable weekly progress",
    "are the adult in the room, even when you're the youngest",
  ],
  [
    "are early to the idea everyone will call obvious in five years",
    "would rather be interesting than agreeable",
    "build tools for the world you think should exist",
    "question the rule everyone else is quietly following",
  ],
  [
    "run on taste and intuition, and are usually right",
    "can feel what a product should be before you can explain it",
    "notice the human story inside the data",
    "make other people feel understood, which is rarer than it sounds",
  ],
];

/** Ties the sign's personality back to the day's mood. Four per mood. */
export const TRAIT_TAIL: Record<Mood, string[]> = {
  caution: [
    "On a day like this, it's worth slowing that instinct down a little.",
    "Today, let that instinct check its work before it acts.",
    "Keep that energy, just give it a little more runway today.",
    "Today, the strongest version of you is the patient one.",
  ],
  opportunity: [
    "That instinct could be exactly what helps you spot today's opening.",
    "Today, that's the quality most likely to find you something new.",
    "Let that lead you somewhere unplanned today.",
    "Today, that's your radar. Trust what it picks up.",
  ],
  go: [
    "Today, that instinct has room to run.",
    "Today is built for exactly that, so lean in.",
    "Let it off the leash today.",
    "Today, that's not a quirk, it's a superpower.",
  ],
  focus: [
    "Today, point all of it at one thing.",
    "Today, aim that at a single problem and watch it give way.",
    "Channel it into one piece of work today and you'll be proud of the result.",
    "Today, narrow it down. One target, no side quests.",
  ],
  people: [
    "Today, it'll go further if you bring someone else in.",
    "Today, share it. Other people will make it better.",
    "Today, that's best spent on the people around you.",
    "Let someone else in on it today; two heads really are better.",
  ],
  reset: [
    "Today, it's okay to pause and adjust.",
    "Today, turn that on your own plans and see what needs a tweak.",
    "Use it today to fix something rather than start something.",
    "Today, give it a rest and let it recharge.",
  ],
};

/**
 * What the Moon's sign does to the day, in sign order. Three each, one for each part of the
 * Moon's 2½-day stay: just arrived, settled in, and about to leave.
 */
export const MOON_WEATHER: string[][] = [
  [
    "That tends to make everyone a bit more impatient and a bit braver. Speed beats polish today, so ship the small thing before lunch.",
    "The impatience is at full strength now. Use it to cut through a decision that's been dragging, not to pick a fight.",
    "The rush is fading. Finish what you started in the last day or two before the next shiny thing arrives.",
  ],
  [
    "That slows the day down in a good way. Steady, repeatable work pays off more than flashy moves.",
    "The pace is calm and solid now. A good day for money matters, long-term bets and anything that compounds.",
    "The steadiness is wearing off and things are about to get chattier. Lock in what you've built before the noise starts.",
  ],
  [
    "That makes for a chatty, restless day. Great for brainstorming and good conversations, harder for long stretches of focus.",
    "Ideas are flying now. Capture them all, judge none of them yet, and pick one to try before the day ends.",
    "The chatter is winding down. Turn yesterday's brainstorm into one clear next step.",
  ],
  [
    "That makes people a little more sensitive than usual. Check in on your team, and look after your runway and yourself.",
    "Feelings run close to the surface now. Lead with care, and give hard feedback gently or tomorrow.",
    "The tender mood is lifting and confidence is on its way back. Tie up anything emotional before the energy turns outward.",
  ],
  [
    "That brings out the urge to be seen. It's a good day to show your work: demo it, post it, present it.",
    "The spotlight is bright now. Share the win, thank the team publicly, and let yourself be proud of something.",
    "The showtime energy is fading into something more practical. Follow up with everyone who saw what you showed.",
  ],
  [
    "That sharpens everyone's eye for detail. Fix the bugs, tidy the docs and sweat the small stuff nobody else will.",
    "The detail focus is at its peak now. Audit something: a funnel, a budget, a codebase, your calendar.",
    "The fussiness is easing and people are about to get more agreeable. Finish your clean-up so you can enjoy it.",
  ],
  [
    "That makes people more open to meeting in the middle. A good day for negotiations, deals and honest co-founder talks.",
    "The mood is cooperative now. Partnerships, design reviews and anything that needs taste and tact go well.",
    "The easy-going mood is about to turn more intense. Settle any open negotiations while everyone is still friendly.",
  ],
  [
    "That turns the volume down and the intensity up. Go deep, keep it quiet and have the hard conversation you've been putting off.",
    "Intensity peaks now. Good for research, strategy and digging into why the numbers look the way they do.",
    "The heaviness is lifting and optimism is on its way. Let go of a grudge or a sunk cost before it does.",
  ],
  [
    "That pulls everyone's attention toward the horizon. Step back from the daily grind and write down where this is all going in ten years.",
    "Optimism is running high now. Pitch the big idea, explore a new market, or learn something just because it's interesting.",
    "The big-picture mood is giving way to something more serious. Turn the vision into a plan before the spreadsheets take over.",
  ],
  [
    "That puts everyone in a serious, get-it-done mood. Look at the numbers, set milestones and do the unglamorous work.",
    "Discipline is at its strongest now. A great day for hard deadlines, budgets and decisions you've been postponing.",
    "The serious mood is loosening and something more inventive is coming. Wrap up the admin so you're free for it.",
  ],
  [
    "That makes the unusual feel a little more possible. The odd idea you keep dismissing deserves a closer look today.",
    "Originality is running high now. Question a default, try a weird experiment, talk to someone outside your bubble.",
    "The rebellious streak is mellowing into something dreamier. Write down your strangest idea before it slips away.",
  ],
  [
    "That softens the edges of the day. Good for design, taste and intuition, not so good for spreadsheets.",
    "Intuition is at its strongest now. Trust your gut on a product call, and make space for creative work.",
    "The dreamy mood is ending and a fresh burst of energy is close. Rest now, so you're ready to move fast soon.",
  ],
];

/** One small, concrete thing to do. ~10 per mood. */
export const MOOD_ACTION: Record<Mood, string[]> = {
  caution: [
    "Before you send or sign anything important, sleep on it.",
    "Write down the one risk you've been avoiding thinking about, and one way to make it smaller.",
    "Check your runway or your key numbers, just so you know where you stand.",
    "Ask one person to poke holes in your plan before you commit to it.",
    "Back up the one file, database or document you'd hate to lose.",
    "Re-read the last important email you sent and check you said what you meant.",
    "Pick the decision you can undo and make it; park the one you can't.",
    "Write down what would have to be true for this bet to fail.",
    "Give yourself a 24-hour rule on anything that costs real money today.",
    "Look at one thing you're sure about and ask what evidence you actually have.",
  ],
  opportunity: [
    "Reply to the message you've been putting off. It might be the one.",
    "Say yes to one small thing you'd normally decline.",
    "Send one short email to someone you admire. Three sentences is plenty.",
    "Write down three ideas before lunch, however silly. Keep the best one.",
    "Tell one person outside your company what you're working on and what you need.",
    "Go back through your notes and pick one idea you abandoned too early.",
    "Join a conversation you'd normally lurk in, and add something useful.",
    "Ask a customer what they'd pay double for.",
    "Leave a 30-minute gap in your calendar and see what fills it.",
    "Follow up with the person from last week's interesting chat.",
  ],
  go: [
    "Ship the thing you've been polishing. Done beats perfect today.",
    "Ask for something you want: the intro, the meeting, the yes.",
    "Put the launch date on the calendar and tell one person about it.",
    "Do the scariest item on your list first, before you can talk yourself out of it.",
    "Send the proposal, the pitch or the pull request you've been sitting on.",
    "Set a deadline for this week that makes you slightly nervous.",
    "Make the decision you've been deferring, and announce it.",
    "Post about what you're building, even if it isn't finished.",
    "Pick the boldest version of today's plan and try it for one hour.",
    "Turn one 'we should' into a 'we will, by Friday'.",
  ],
  focus: [
    "Block two hours with no meetings and no notifications, and protect them.",
    "Pick one problem and write down what 'solved' looks like before you start.",
    "Turn off notifications until lunch and see how much you get done.",
    "Close every tab that isn't about the one thing that matters today.",
    "Put your phone in another room for your first hour of work.",
    "Write the single most important task on a sticky note and stick it to your screen.",
    "Decline one meeting politely and use the time for deep work.",
    "Work in 50-minute stretches with a real break in between.",
    "Finish one thing completely before you open anything new.",
    "Spend the first 20 minutes of the day on your hardest problem, not your inbox.",
  ],
  people: [
    "Message one person you haven't spoken to in a while, just to check in.",
    "Ask a teammate what's getting in their way, then listen to the whole answer.",
    "Get a second opinion on the decision you've been chewing on.",
    "Thank someone specifically for something they did this week.",
    "Book a quick call with a customer and just listen.",
    "Make one introduction between two people who should know each other.",
    "Ask someone for feedback, and resist the urge to explain yourself.",
    "Have lunch or coffee with someone outside your usual circle.",
    "Give someone on your team credit in front of others.",
    "Ask a mentor one specific question you've been stuck on.",
  ],
  reset: [
    "Cancel one meeting that doesn't need you and use the time to think.",
    "Write down one assumption you're making, and ask whether it's still true.",
    "Clear out one thing: a stale task, an old doc, a project you've outgrown.",
    "Spend 15 minutes writing what you'd do differently if you started over.",
    "Take a walk without your phone and let your mind wander.",
    "Delete or archive ten things from your to-do list that you'll never do.",
    "Look at last month's plan and cross off what no longer matters.",
    "Fix one small annoying thing in your workflow that slows you down every day.",
    "Go to bed earlier than usual. Tomorrow's you will thank you.",
    "Write a short note on what you learned this week, while it's fresh.",
  ],
};

/** A word about the day of the week, Sunday first. Two each. */
export const WEEKDAY: string[][] = [
  [
    "It's Sunday, so go easy on yourself. A little planning for the week is plenty.",
    "It's Sunday: rest is part of the job, even for founders.",
  ],
  [
    "It's Monday, which makes it a good day to set one clear goal for the week.",
    "It's Monday. Decide what would make this a good week, then start on it.",
  ],
  [
    "It's Tuesday, usually the most productive day of the week. Make the most of it.",
    "It's Tuesday: the week's momentum is yours to use.",
  ],
  [
    "It's Wednesday, halfway through. A good moment to check you're working on the right things.",
    "It's Wednesday. Look at the week so far and adjust the second half.",
  ],
  [
    "It's Thursday, so there's still time to land something before the weekend.",
    "It's Thursday. Push the thing that has to be done by Friday.",
  ],
  [
    "It's Friday: wrap up loose ends and write down where you'll start on Monday.",
    "It's Friday. Celebrate one win from this week, however small.",
  ],
  [
    "It's Saturday, a good day for side projects and slow thinking.",
    "It's Saturday. Do something that has nothing to do with work, and see what ideas show up.",
  ],
];

/** The Sun's sign sets the season ("Sagittarius season"); how it sits with your sign. */
export const SEASON_LINE: Record<AspectName, (season: string, you: string) => string> = {
  conjunction: (s) => `It's ${s} season, your season: the Sun is in your sign, so this is your month to be seen.`,
  "semi-sextile": (s) => `It's ${s} season, next door to yours. A good month for getting things in order.`,
  sextile: (s) => `It's ${s} season, which gets along well with your sign: a month of easy openings.`,
  square: (s) => `It's ${s} season, which rubs your sign the wrong way a bit. Expect some useful friction this month.`,
  trine: (s) => `It's ${s} season, a sign of your element, so this month tends to flow for you.`,
  quincunx: (s) => `It's ${s} season, a sign with little in common with yours. A month to adapt rather than force.`,
  opposition: (s, you) => `It's ${s} season, the opposite of ${you}. A month that's all about partners and other people.`,
};

/** Venus is about people, money and taste. */
export const VENUS_LINE: Record<AspectName, (venus: string) => string> = {
  conjunction: (v) => `Venus, the planet of charm and money, is in your sign (${v}) right now, so people are drawn to you. Ask for the thing.`,
  "semi-sextile": (v) => `Venus is in ${v}, next to your sign. Small kindnesses go a long way this week.`,
  sextile: (v) => `Venus in ${v} is friendly to your sign: good for partnerships, pricing and design.`,
  square: (v) => `Venus in ${v} clashes a little with your sign, so watch the spending and the small frictions with people.`,
  trine: (v) => `Venus in ${v} sits easily with your sign. A good stretch for deals and for making things beautiful.`,
  quincunx: (v) => `Venus in ${v} is at an awkward angle to your sign. Relationships need a bit of extra care right now.`,
  opposition: (v) => `Venus is in ${v}, opposite your sign, which puts the spotlight on your partners: co-founders, investors, customers.`,
};

/** Mars is about drive, energy and conflict. */
export const MARS_LINE: Record<AspectName, (mars: string) => string> = {
  conjunction: (m) => `Mars, the planet of drive, is in your sign (${m}), so your energy is high. Channel it, don't spray it.`,
  "semi-sextile": (m) => `Mars is in ${m}, next to your sign. Your energy is better spent on preparation than on battles.`,
  sextile: (m) => `Mars in ${m} gives your sign a helpful push. A good stretch to start something physical or hard.`,
  square: (m) => `Mars in ${m} squares your sign, so tempers can run short. Pick your fights carefully.`,
  trine: (m) => `Mars in ${m} fuels your sign nicely: stamina is on your side for a big push.`,
  quincunx: (m) => `Mars in ${m} is at an odd angle to your sign. Pace yourself, and don't force what isn't moving.`,
  opposition: (m) => `Mars is in ${m}, opposite your sign. Competition gets louder; let it sharpen you rather than rattle you.`,
};

/** Shown while Mercury is retrograde (about three weeks, three or four times a year). */
export const MERCURY_RX: string[] = [
  "Mercury is retrograde right now, which astrologers blame for crossed wires and tech hiccups. Believe it or not, re-reading before you send, deploy or sign never hurts.",
  "Mercury is still retrograde. Astrologers say it scrambles messages, so confirm the meeting time and check who's on the email thread.",
  "Mercury retrograde continues, traditionally a time for re-doing rather than starting: revisit, revise, reconnect.",
  "With Mercury retrograde, astrologers suggest backing up your files and keeping your expectations of other people's inboxes low.",
  "Mercury is retrograde, so give old projects and old contacts a second look. Traditionally it's when things from the past come back around.",
  "Still in Mercury retrograde territory. If a launch can wait a few days, astrologers would say let it; if it can't, test twice.",
];
