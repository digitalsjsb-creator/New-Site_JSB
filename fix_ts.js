const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            results = results.concat(walk(filePath));
        } else if (filePath.endsWith('page.tsx')) {
            results.push(filePath);
        }
    });
    return results;
}

const files = walk('c:/Users/Admin/Desktop/NW/src/app');
files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;

    if (content.includes('Promise<Metadata>') && !content.includes('import type { Metadata }') && !content.includes('import { Metadata }')) {
        const importMatch = content.match(/import .*?;\r?\n/);
        if (importMatch) {
            content = content.replace(importMatch[0], importMatch[0] + "import type { Metadata } from 'next';\n");
            changed = true;
        }
    }

    if (content.includes('getLocalizedSEO')) {
        if (content.match(/const\s+(dict|dictionary)\s*=\s*await\s+getDictionary\(([^)]+)\)\s*;/g)) {
            content = content.replace(/const\s+(dict|dictionary)\s*=\s*await\s+getDictionary\(([^)]+)\)\s*;/g, 'const $1: any = await getDictionary($2);');
            changed = true;
        }
    }

    if (file.includes('blogs') || file.includes('articles')) {
        if (content.includes('__html: article.content }')) {
            content = content.replace(/__html:\s*(article|blog)\.content\s*\}/g, '__html: $1.content || "" }');
            changed = true;
        }
    }
    
    // Quick fix for the missing founderPage property error
    if (file.includes('message-from-the-founder')) {
        content = content.replace(/dict\.companyInformation\.founderPage/g, '(dict as any).companyInformation.founderPage');
        changed = true;
    }

    if (changed) {
        fs.writeFileSync(file, content);
    }
});
console.log('Fixed TS issues.');
