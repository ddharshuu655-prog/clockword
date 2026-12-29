const PROMPTS = [
  'CH', 'TH', 'ST', 'AR', 'EN', 'IN', 'OR', 'AN', 'ER', 'ON',
  'AL', 'AT', 'ES', 'RE', 'TE', 'TI', 'RO', 'LI', 'CO', 'MA',
];

/**
 * Pick a random letter-pair prompt for the player.
 * @returns {string}
 */
export function pickPrompt() {
  const index = Math.floor(Math.random() * PROMPTS.length);
  return PROMPTS[index];
}

/**
 * Basic Phase 1 word validation:
 * - At least 3 alphabetic characters
 * - Contains the current prompt substring
 * @param {string} word
 * @param {string} prompt
 * @returns {boolean}
 */
export function isValidWord(word, prompt) {
  if (!/^[a-z]{3,}$/i.test(word)) return false;
  return word.toLowerCase().includes(prompt.toLowerCase());
}
