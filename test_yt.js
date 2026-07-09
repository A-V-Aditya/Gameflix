const yts = require('yt-search');

async function testSearch() {
    try {
        const r = await yts('Apex Legends gameplay');
        const videos = r.videos.slice(0, 5);
        videos.forEach(v => {
            console.log(`Title: ${v.title}`);
            console.log(`Author: ${v.author.name}`);
            console.log(`Video ID: ${v.videoId}`);
            console.log('---');
        });
    } catch (e) {
        console.error(e);
    }
}
testSearch();
