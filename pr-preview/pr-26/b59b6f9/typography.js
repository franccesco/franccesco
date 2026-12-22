// typography.js — straight quotes, as they are typed, into the ones a book is set with.

// A quote opens after nothing, a space, an opening bracket, a dash or another
// opening quote. Anywhere else it closes, or is an apostrophe.
const OPENS = /[\s([{<\u2013\u2014\u2018\u201c/-]/;

// `before` is the character ahead of the text, for a text that is cut into
// pieces, like the parts of a sentence with a link in it.
function quotes(text, before = ' ') {
  return text.replace(/["']/g, (mark, at) => {
    const last = at ? text[at - 1] : before;
    // The character before may itself be a straight quote: "'like this,' they said"
    const opens = OPENS.test(last) || (/["']/.test(last) && OPENS.test(at > 1 ? text[at - 2] : ' '));
    if (mark === '"') return opens ? '\u201c' : '\u201d';
    // '90s is short for something, so its mark is an apostrophe.
    return opens && !/^\d\ds?\b/.test(text.slice(at + 1)) ? '\u2018' : '\u2019';
  });
}

export { quotes };
