# burmese_proverb

Burmese (Myanmar) proverbs in your terminal.

## Usage
```
npx burmese_proverb               # random proverb
npx burmese_proverb --today       # proverb of the day
npx burmese_proverb -l en         # English meaning
npx burmese_proverb -s patience   # search
npx burmese_proverb --json        # JSON output
```

## Burmese text looks broken?
Most terminals cannot draw Burmese correctly (vowels and stacked letters
appear in the wrong place). The data is fine. Options:
- Use English by default: add `export BURMESE_PROVERB_LANG=en` to `~/.zshrc`
- Use `--json` and view the output in an editor

## Data and credits
- [Wiktionary: Burmese proverbs](https://en.wiktionary.org/wiki/Category:Burmese_proverbs), CC BY-SA 4.0
- [myanmar_proverbs_lexicon](https://huggingface.co/datasets/freococo/myanmar_proverbs_lexicon) by freococo, CC0 1.0 (proverbs collected by Dr. Win Thein, mmproverbs.pro)