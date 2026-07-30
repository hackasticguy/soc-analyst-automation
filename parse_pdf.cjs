const fs = require('fs');
const pdf = require('pdf-parse');

let dataBuffer = fs.readFileSync('test4.pdf');

pdf(dataBuffer).then(function(data) {
    console.log("Number of pages:", data.numpages);
    console.log("Info:", data.info);
    
    // Split the text into pages manually (roughly by some common keywords, or just logging the first 1000 characters)
    console.log("Text length:", data.text.length);
    console.log("Start text:", data.text.substring(0, 1000));
});
