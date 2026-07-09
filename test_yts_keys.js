const yts = require('yt-search');
async function test() {
    const r = await yts('Valorant gameplay');
    console.log(r.videos.length);
    
    // Check if there are more videos?
    // r has a 'next' function or something?
    // yt-search returns a bunch of stuff. Let's see the keys:
    console.log(Object.keys(r));
}
test();
