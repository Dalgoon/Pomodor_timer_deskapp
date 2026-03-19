const fs = require('fs');
const path = require('path');
const axios = require('axios');

const sounds = [
  { name: 'bell.mp3', url: 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_0625c1539c.mp3' },
  { name: 'chime.mp3', url: 'https://cdn.pixabay.com/download/audio/2021/08/09/audio_82c502da21.mp3' },
  { name: 'ding.mp3', url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_1739818804.mp3' },
  { name: 'digital.mp3', url: 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_3d1ef3bc2d.mp3' },
  { name: 'soft.mp3', url: 'https://cdn.pixabay.com/download/audio/2022/10/25/audio_40df0d6ee6.mp3' }
];

const dir = path.join(__dirname, 'assets', 'sounds');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

async function download() {
  for (const sound of sounds) {
    const filePath = path.join(dir, sound.name);
    if (!fs.existsSync(filePath)) {
      try {
        console.log(`Downloading ${sound.name}...`);
        const response = await axios({ method: 'GET', url: sound.url, responseType: 'stream' });
        
        response.data.pipe(fs.createWriteStream(filePath));
        
        await new Promise((resolve, reject) => {
          response.data.on('end', () => resolve());
          response.data.on('error', err => reject(err));
        });
        console.log(`Saved ${sound.name}`);
      } catch (err) {
        console.error(`Failed to download ${sound.name}: ${err.message}`);
      }
    } else {
      console.log(`${sound.name} already exists. Skipping.`);
    }
  }
}

download();
