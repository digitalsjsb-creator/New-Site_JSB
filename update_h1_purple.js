const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else { 
            if (file.endsWith('.tsx') && !file.includes('node_modules')) results.push(file);
        }
    });
    return results;
}

const files = walk('c:/Users/Admin/Desktop/NW/src/app');
let updatedCount = 0;

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    
    // Replace text-brand-primary with text-brand-secondary in h1
    content = content.replace(/<h1([^>]*)text-brand-primary([^>]*)>/g, '<h1$1text-brand-secondary$2>');

    if (content !== original) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Updated: ' + file);
        updatedCount++;
    }
});

console.log(`Successfully updated H1s in ${updatedCount} files.`);
