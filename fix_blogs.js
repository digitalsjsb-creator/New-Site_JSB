const fs = require('fs');
const path = require('path');

const blogsJsonPath = path.join(__dirname, 'src', 'data', 'blogs.json');
const blogsData = JSON.parse(fs.readFileSync(blogsJsonPath, 'utf8'));

blogsData.blogs = blogsData.blogs.map(blog => {
    if (blog.excerpt.includes('<')) {
        // Find the first actual paragraph in the HTML file for a better excerpt
        const filePath = path.join(__dirname, 'public', blog.staticUrl);
        if (fs.existsSync(filePath)) {
            const content = fs.readFileSync(filePath, 'utf8');
            const h2Index = content.indexOf('<h2');
            const articleContent = h2Index !== -1 ? content.substring(h2Index) : content;
            const pMatch = articleContent.match(/<p[^>]*>(.*?)<\/p>/s);
            if (pMatch) {
                blog.excerpt = pMatch[1].replace(/<[^>]+>/g, '').trim().replace(/\s{2,}/g, ' ').substring(0, 150) + "...";
            } else {
                blog.excerpt = blog.excerpt.replace(/<[^>]+>/g, '').trim().substring(0, 150) + "...";
            }
        } else {
            blog.excerpt = blog.excerpt.replace(/<[^>]+>/g, '').trim().substring(0, 150) + "...";
        }
    }
    blog.title = blog.title.replace(/<[^>]+>/g, ' ').replace(/\s{2,}/g, ' ').trim();
    return blog;
});

fs.writeFileSync(blogsJsonPath, JSON.stringify(blogsData, null, 2));
console.log('Fixed blog excerpts and titles.');
