const { Transform, PassThrough } = require('stream');

const colors = {
    reset: "\x1b[0m",
    red: "\x1b[31m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m"
};


class UpperCaseStream extends Transform {
    _transform(chunk, enc, cb) {
        const result = chunk.toString()
            .split('')
            .map(c => /[a-z]/i.test(c) ? c.toUpperCase() : c)
            .join('');

        this.push(`\n[UPPERCASE]\n${result}`);
        cb();
    }
}


class StatsStream extends Transform {
    constructor() {
        super();
        this.chars = 0;
        this.words = 0;
    }

    _transform(chunk, enc, cb) {
        const input = chunk.toString();

        this.chars += input.trim().replace(/\s+/g, '').length;
        this.words += input.trim().split(/\s+/).filter(Boolean).length;

        this.push(`\n[ORIGINAL]\n${input}`);
        this.push(`\n[STATS]\nWords: ${this.words}\nChars: ${this.chars}\n`);
        cb();
    }
}


class HighlightStream extends Transform {
    constructor(map) {
        super();
        this.map = map;
    }

    _transform(chunk, enc, cb) {
        let text = chunk.toString();

        for (const word in this.map) {
            const color = this.map[word];
            const regex = new RegExp(`\\b${word}\\b`, 'gi');

            text = text.replace(regex, `${color}${word}${colors.reset}`);
        }

        text = text.replace(/\b\d+\b/g, `${colors.yellow}$&${colors.reset}`);

        this.push(`\n[HIGHLIGHT]\n${text}`);
        cb();
    }
}


const input = new PassThrough();

const keywords = {
    error: colors.red,
    success: colors.green,
    warning: colors.blue
};

input.pipe(new UpperCaseStream()).pipe(process.stdout);
input.pipe(new StatsStream()).pipe(process.stdout);
input.pipe(new HighlightStream(keywords)).pipe(process.stdout);

process.stdin.pipe(input);

console.log("Enter text (Ctrl+C to finish):");