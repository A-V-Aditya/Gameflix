const yts = require('yt-search');
async function test() {
    const r = await yts('Valorant gameplay');
    console.log(r.videos.length);
}
test();
