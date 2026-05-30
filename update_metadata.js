const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(filePath));
        } else if (filePath.endsWith('page.tsx')) {
            const content = fs.readFileSync(filePath, 'utf8');
            if (content.includes('export async function generateMetadata')) {
                results.push(filePath);
            }
        }
    });
    return results;
}

const files = walk('c:/Users/Admin/Desktop/NW/src/app');

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // 1. Inject the import if missing
    if (!content.includes('getLocalizedSEO')) {
        // Find the last import
        const lastImportIndex = content.lastIndexOf('import ');
        const endOfLastImport = content.indexOf('\n', lastImportIndex) + 1;
        content = content.slice(0, endOfLastImport) + `import { getLocalizedSEO } from '@/utils/seoHelper';\n` + content.slice(endOfLastImport);
    }

    // 2. Compute the slug
    // Format: ...\src\app\[country]\[lang]\capabilities\page.tsx
    let match = file.match(/\\\[lang\]\\(.+)\\page\.tsx$/);
    let slug = '';
    if (match && match[1]) {
        slug = '/' + match[1].replace(/\\/g, '/');
    }

    // 3. Fix the generateMetadata signature
    // Replace { params: Promise<{ lang: string }> } with { params: Promise<{ country: string, lang: string }> }
    content = content.replace(/Promise<\{\s*lang:\s*string\s*\}>/g, 'Promise<{ country: string, lang: string }>');
    // If it's { params }: Props and Props needs fixing, we don't Regex it here, but many use the inline signature.
    // Let's replace the Props interface if it exists:
    content = content.replace(/interface\s+Props\s*\{\s*params:\s*Promise<\{\s*lang:\s*string\s*\}>\s*;/g, 'interface Props {\n    params: Promise<{ country: string, lang: string }>;');

    // 4. Inject 'country' extraction
    content = content.replace(/const\s+\{\s*lang\s*\}\s*=\s*(await\s+)?params;/g, 'const { country, lang } = await params;');

    // 5. Replace `return { title: ..., description: ... };` with `return getLocalizedSEO({ title: ..., description: ..., country, lang, slug: '...' });`
    // This Regex matches from `return {` to the matching outer `};`
    // Since some files have deeply nested objects (like openGraph), we use a safe replacement strategy:
    // We just find `return {` and replace it with `return getLocalizedSEO({ \n country, \n lang, \n slug: '${slug}',`, and `};` at the END of the function logic...
    // Wait, regex for nested objects is hard.
    
    // Better strategy for modifying the return:
    // Look for `return {` inside `generateMetadata`
    const functionStart = content.indexOf('export async function generateMetadata');
    if (functionStart !== -1) {
        const returnStart = content.indexOf('return {', functionStart);
        if (returnStart !== -1) {
            // Replace 'return {' with 'return getLocalizedSEO({'
            content = content.substring(0, returnStart) + 'return getLocalizedSEO({' + content.substring(returnStart + 8);
            
            // Now we need to insert country, lang, slug before the closing `};` of that return.
            // Since there's a React component right after `generateMetadata`, we can look for `export default`
            const exportDefaultIndex = content.indexOf('export default', returnStart);
            if (exportDefaultIndex !== -1) {
                // The `};` right before `export default` is the end of `generateMetadata`
                const lastBraceBeforeExportDefault = content.lastIndexOf('}', exportDefaultIndex);
                // Also we need to close the `getLocalizedSEO(...)` call -> `});`
                
                // Let's just find the `};` terminating the return block.
                // We parse forward counting braces.
                let braceCount = 0;
                let endIndex = -1;
                for (let i = returnStart + 'return getLocalizedSEO('.length; i < content.length; i++) {
                    if (content[i] === '{') braceCount++;
                    if (content[i] === '}') {
                        if (braceCount === 1) {
                            endIndex = i;
                            break;
                        }
                        braceCount--;
                    }
                }

                if (endIndex !== -1) {
                    const injection = `,\n        country,\n        lang,\n        slug: '${slug}'\n    });`;
                    // Note: endIndex points to `}`, so we replace `}` with the injection.
                    content = content.substring(0, endIndex) + injection + content.substring(endIndex + 1);
                    // However, we also need to make sure we erase the `;` after `}` if we replaced `}`.
                    // Actually, if we replaced `}`, the original was `};`. We changed it to `\n    });;` which has a double semicolon, but JS allows that.
                    content = content.replace(/\}\);\s*;/g, '});');
                }
            }
        }
    }

    fs.writeFileSync(file, content);
});

console.log('Successfully updated metadata across ' + files.length + ' files.');
