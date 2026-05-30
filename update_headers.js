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
    
    // Replace text-black in h1 With text-brand-primary (Green)
    content = content.replace(/<h1([^>]*)text-black([^>]*)>/g, '<h1$1text-brand-primary$2>');
    
    // Replace text-black in h2 With text-brand-secondary (Purple)
    content = content.replace(/<h2([^>]*)text-black([^>]*)>/g, '<h2$1text-brand-secondary$2>');

    // Replace text-black in h3 With text-brand-primary (Green)
    content = content.replace(/<h3([^>]*)text-black([^>]*)>/g, '<h3$1text-brand-primary$2>');
    
    // Replace text-black in h4 With text-brand-secondary (Purple)
    content = content.replace(/<h4([^>]*)text-black([^>]*)>/g, '<h4$1text-brand-secondary$2>');

    if (content !== original) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Updated: ' + file);
        updatedCount++;
    }
});

console.log(`Successfully updated headings in ${updatedCount} files.`);
