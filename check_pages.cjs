const fs = require('fs');
const pdf = require('pdf-parse');

let dataBuffer = fs.readFileSync('test5.pdf');

pdf(dataBuffer).then(function(data) {
    console.log("Total Pages:", data.numpages);
    // pdf-parse concatenates all text. We can't easily see per-page text unless we parse differently.
    // Let's just write data.text to a file to inspect.
    fs.writeFileSync('parsed_text.txt', data.text);
    console.log("Text written to parsed_text.txt");
});
