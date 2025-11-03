const BAD_WORDS = [
  'badword1','badword2','fuck','shit'
];

function checkText(text) {
  if (!text) return { isClean: true, matches: [] };
  const lower = text.toLowerCase();
  const matches = BAD_WORDS.filter(w => lower.includes(w));
  return { isClean: matches.length === 0, matches };
}

module.exports = { checkText };
