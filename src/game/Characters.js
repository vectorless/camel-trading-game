// Character definitions with unique dialogue and portrait config

export const CHARACTERS = {
  malik: {
    id: 'malik',
    name: 'Malik the Apprentice',
    shortName: 'Malik',
    title: 'Street Peddler',
    difficulty: 'easy',
    difficultyLabel: 'EASY',
    accentColor: 0x44cc66,
    portrait: 'malik',
    loseText: 'Malik drops his wares and scurries away.',
    winText: 'Malik stumbles into the Maharaja\'s favor... somehow.',
    dialogue: {
      thinking: [
        'Uhh... let me think...',
        'Wait, which ones are mine?',
        'I learned this yesterday...',
        'My master said to do... this?',
        'Okay okay, I got this.',
      ],
      take_one: [
        'Ooh, shiny!',
        'I\'ll take this one. I think.',
        'Is this a good one?',
        'My master would approve!',
      ],
      take_camels: [
        'Come here, little camels!',
        'I love camels!',
        'More friends for my herd!',
        'Camels are always good, right?',
      ],
      exchange: [
        'Swapsies!',
        'Wait, did I do that right?',
        'A trade! I\'m a real trader now!',
        'I hope this works...',
      ],
      sell: [
        'Cha-ching! ...I think.',
        'Money! I made money!',
        'My master will be proud!',
        'Is that a lot of rupees?',
      ],
      sell_big: [
        'Whoa, LOOK at all those tokens!',
        'I\'m rich! Well, richer!',
        'Did I just... win big?!',
        'Wait, that was actually good!',
      ],
      player_sell: [
        'Oh... nice one.',
        'How did you know to do that?',
        'I should have sold those...',
        'That looked important.',
      ],
      player_sell_big: [
        'That\'s so many tokens!',
        'Okay, NOW I\'m worried.',
        'My master never sold that many!',
        'Wow. Just... wow.',
      ],
      player_take: [
        'Hey, I wanted that!',
        'Oh well, plenty more.',
        'Good choice, I guess.',
        'Fine, take it...',
      ],
      round_win: [
        'I won?! I actually WON!',
        'Wait, really? The seal is mine?',
        'My master won\'t believe this!',
      ],
      round_lose: [
        'Aww, I\'ll get you next time!',
        'That was a practice round, right?',
        'I\'m still learning...',
      ],
      game_win: [
        'I\'M the Maharaja\'s trader?! ME?!',
      ],
      game_lose: [
        'Good game! Teach me your ways?',
        'I need more practice...',
      ],
      idle: [
        'So... what do I do again?',
        'Your turn! No pressure.',
        'Take your time, I\'m learning by watching.',
        'Is it hot in here or is it just the bazaar?',
        'I wonder what my master would do...',
      ],
    },
  },

  zara: {
    id: 'zara',
    name: 'Zara al-Nazari',
    shortName: 'Zara',
    title: 'Cyber-Merchant',
    difficulty: 'medium',
    difficultyLabel: 'MEDIUM',
    accentColor: 0xd4a843,
    portrait: 'zara',
    loseText: 'Zara al-Nazari has earned the Maharaja\'s favor.',
    winText: 'You are the Maharaja\'s personal trader!',
    dialogue: {
      thinking: [
        'Hmm, let me consider...',
        'The market whispers to me...',
        'Patience... I see the patterns.',
        'My neural implants are calculating.',
        'The bazaar reveals its secrets.',
      ],
      take_one: [
        'I\'ll take that, thank you.',
        'This one caught my eye.',
        'A fine addition to my collection.',
        'The market provides.',
      ],
      take_camels: [
        'These beasts will serve me well.',
        'Come, my chrome-plated friends!',
        'A trader is nothing without camels.',
        'More camels, more leverage.',
      ],
      exchange: [
        'A fair trade... for me.',
        'The art of the deal.',
        'Let us rearrange the market.',
        'A calculated swap.',
      ],
      sell: [
        'The Maharaja pays well for these.',
        'Rupees flow like data streams.',
        'A profitable transaction.',
        'Business is business.',
      ],
      sell_big: [
        'Now THAT is a sale!',
        'The bonus tokens are mine!',
        'Watch and learn, trader.',
        'Quantity has a quality of its own.',
      ],
      player_sell: [
        'Not bad... for an amateur.',
        'Hmph. Enjoy it while it lasts.',
        'A decent move, I suppose.',
        'The market favors the bold.',
      ],
      player_sell_big: [
        'Impressive. I underestimated you.',
        'Those bonus tokens should be mine!',
        'A worthy opponent, it seems.',
      ],
      player_take: [
        'Go ahead, take it.',
        'I had my eye on that one...',
        'The market shifts.',
        'An interesting choice.',
      ],
      round_win: [
        'As expected. The seal is mine.',
        'You fought well, but not well enough.',
        'The Neon Bazaar always wins.',
      ],
      round_lose: [
        'Enjoy this victory. It won\'t last.',
        'A minor setback. Nothing more.',
        'The next round will be different.',
      ],
      game_win: [
        'The Maharaja\'s favor is mine!',
        'A worthy opponent, but outmatched.',
      ],
      game_lose: [
        'You\'ve earned the title, trader.',
        'Perhaps we\'ll meet again in the bazaar.',
      ],
      idle: [
        'Your move, trader.',
        'I\'m watching your every card.',
        'Take your time... I\'m patient.',
        'Choose wisely.',
        'Don\'t keep the Maharaja waiting.',
      ],
    },
  },

  oracle: {
    id: 'oracle',
    name: 'The Oracle of Nyx',
    shortName: 'Oracle',
    title: 'Shadow Broker',
    difficulty: 'hard',
    difficultyLabel: 'HARD',
    accentColor: 0xaa44ff,
    portrait: 'oracle',
    loseText: 'The Oracle of Nyx claims the Maharaja\'s throne.',
    winText: 'You defeated the Oracle! The Maharaja is yours!',
    dialogue: {
      thinking: [
        '...',
        'The threads of fate converge.',
        'I have foreseen this moment.',
        'All outcomes lead to my victory.',
        'The void calculates.',
      ],
      take_one: [
        'This was always meant to be mine.',
        'Predetermined.',
        'The weave demands it.',
        'As I foresaw.',
      ],
      take_camels: [
        'The beasts answer to the void.',
        'Even camels serve the Oracle.',
        'They were never truly yours.',
        'The herd bows to prophecy.',
      ],
      exchange: [
        'The market bends to my will.',
        'A reconfiguration of destiny.',
        'Chaos serves order.',
        'Every exchange was written.',
      ],
      sell: [
        'The Maharaja\'s gold flows to me.',
        'Another thread of fate fulfilled.',
        'Profit is inevitable.',
        'The void takes its tithe.',
      ],
      sell_big: [
        'Destiny rewards the patient.',
        'The great convergence.',
        'You never had a chance.',
        'The prophecy unfolds.',
      ],
      player_sell: [
        'A futile gesture.',
        'The outcome remains unchanged.',
        'Interesting. But irrelevant.',
        'You delay the inevitable.',
      ],
      player_sell_big: [
        '...unexpected. But accounted for.',
        'A deviation. The void adjusts.',
        'Impressive. Your fate shifts slightly.',
        'Perhaps you are worthy after all.',
      ],
      player_take: [
        'Take what you will. It matters not.',
        'The market replenishes. I remain.',
        'A predictable choice.',
        'The pattern holds.',
      ],
      round_win: [
        'This was ordained.',
        'The seal was always mine.',
        'Fate is not a game, trader.',
      ],
      round_lose: [
        'An anomaly. Nothing more.',
        'The threads will be rewoven.',
        'Even the Oracle must adapt.',
      ],
      game_win: [
        'The prophecy is fulfilled.',
        'You never stood a chance.',
      ],
      game_lose: [
        'You have broken the prophecy. Remarkable.',
        'The void... acknowledges you.',
      ],
      idle: [
        'I already know your move.',
        'The void watches.',
        'Every path leads to your defeat.',
        'Proceed. Your fate awaits.',
        'Time is meaningless. But yours runs short.',
      ],
    },
  },
};

export function getCharacter(id) {
  return CHARACTERS[id] || CHARACTERS.zara;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getDialogue(character, event) {
  const lines = character.dialogue[event] || character.dialogue.idle;
  return pick(lines);
}
