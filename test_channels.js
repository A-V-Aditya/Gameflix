const yts = require('yt-search');
async function test() {
    const r = await yts('pewdiepie');
    console.log(r.channels.slice(0, 2));
}
test();
