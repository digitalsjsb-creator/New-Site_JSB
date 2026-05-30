const fs = require('fs');
const path = require('path');

const blogsDir = path.join(__dirname, 'public', 'blogs');
const blogsJsonPath = path.join(__dirname, 'src', 'data', 'blogs.json');

const files = fs.readdirSync(blogsDir).filter(f => f.startsWith('JSB Blog') && f.endsWith('.html'));

const blogsData = JSON.parse(fs.readFileSync(blogsJsonPath, 'utf8'));

const newBlogs = files.map(file => {
    const filePath = path.join(blogsDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Extract title from <title> or <h1>
    let title = file.replace('.html', '');
    const titleMatch = content.match(/<title>(.*?)<\/title>/);
    if (titleMatch) title = titleMatch[1].replace(' | Jayashree Spunbond Blog', '');
    if (titleMatch) title = title.replace(' | Jayashree Spunbond', '');
    
    const h1Match = content.match(/<h1[^>]*>(.*?)<\/h1>/s);
    if (h1Match) title = h1Match[1].trim().replace(/\n/g, ' ').replace(/\s{2,}/g, ' ');

    let image = "https://images.unsplash.com/photo-1542038758-1021489687e4?q=80&w=2670&auto=format&fit=crop";
    const imgMatch = content.match(/<img[^>]*src=['"]([^'"]*)['"]/);
    if (imgMatch) image = imgMatch[1];
    
    let excerpt = "";
    const pMatch = content.match(/<p[^>]*border-highlight-yellow[^>]*>(.*?)<\/p>/s);
    if (pMatch) {
       excerpt = pMatch[1].trim().replace(/\n/g, ' ').replace(/\s{2,}/g, ' ');
    } else {
       const p2Match = content.match(/<p[^>]*>(.*?)<\/p>/s);
       if (p2Match) excerpt = p2Match[1].trim().replace(/\n/g, ' ').replace(/\s{2,}/g, ' ').substring(0, 150) + "...";
    }

    return {
        category: "Industry Insights",
        title: title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
        staticUrl: `/blogs/${file}`,
        date: "Apr 13, 2026",
        readTime: "5 min read",
        author: "Jayashree Spunbond",
        excerpt: excerpt,
        image: image
    };
});

// Avoid duplicates based on staticUrl
const existingUrls = new Set(blogsData.blogs.map(b => b.staticUrl));
const toAdd = newBlogs.filter(b => !existingUrls.has(b.staticUrl));

blogsData.blogs = [...toAdd, ...blogsData.blogs];

fs.writeFileSync(blogsJsonPath, JSON.stringify(blogsData, null, 2));
console.log(`Added ${toAdd.length} new blogs.`);
