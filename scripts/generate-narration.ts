/**
 * Генерация MP3 через Edge TTS.
 * Запуск: npm run generate:narration
 */
import { mkdir, rename, unlink } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'media', 'akhmad')

const VOICE = 'ru-RU-DmitryNeural'
const PROSODY = { rate: 0.82, pitch: '-10Hz', volume: 100 }

const chapters = [
  {
    file: 'presidency.mp3',
    text: 'В две тысячи третьем году Ахмат Абдулхамидович Кадыров был избран первым Президентом Чеченской Республики. Он приступил к восстановлению разрушенного, к возвращению людей к нормальной жизни, к укреплению законности и порядка. Его президентство стало символом надежды — надежды на мирный дом, на школы и больницы, на будущее детей Чечни.',
  },
  {
    file: 'peace-builder.mp3',
    text: 'На рубеже тысячелетий Чеченская Республика переживала тяжёлые испытания. Ахмат-Хаджи Кадыров сделал исторический выбор в пользу мира и восстановления. В диалоге с Президентом России он отстаивал будущее своего народа. Его мужество и решимость стали опорой для тысяч семей, жаждавших спокойствия.',
  },
  {
    file: 'legacy.mp3',
    text: 'Пятого мая две тысячи четвёртого года жизнь Ахмата-Хаджи оборвалась. Но его дело не прервалось. Память о нём хранят народ Чеченской Республики, Россия и весь Кавказ. Чеченский государственный университет носит его имя. Музей, в котором вы находитесь, — это живая история человека, отдавшего всё ради мира и будущего своего народа. Да пребудет память об Ахмате-Хаджи в сердцах поколений.',
  },
]

await mkdir(outDir, { recursive: true })

const tts = new MsEdgeTTS()
await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3)

for (const chapter of chapters) {
  const target = join(outDir, chapter.file)
  console.log(`Озвучка: ${chapter.file}…`)

  const { audioFilePath } = await tts.toFile(outDir, chapter.text, PROSODY)

  try {
    await unlink(target).catch(() => {})
    await rename(audioFilePath, target)
    console.log(`  ✓ ${target}`)
  } catch (error) {
    console.error(`  ✗ ${chapter.file}:`, error)
    process.exitCode = 1
  }
}

tts.close()
console.log('Озвучка «Голос гор» готова.')
