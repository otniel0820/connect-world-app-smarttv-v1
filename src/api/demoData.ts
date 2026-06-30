// Datos demo — usados al entrar con "Ver demo" (sin credenciales reales).
// A diferencia del resto del catálogo, los IDs son URLs COMPLETAS de streams
// públicos de prueba: buildStreamInfo() las trata como URL cruda (caso default),
// así el contenido reproduce de verdad (útil para la revisión de las tiendas).
import type { Channel, Movie, Series, SeriesEpisode } from '@/types/models';

const VID = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample';
const IMG = `${VID}/images`;

export const demoMovies: Movie[] = [
  { id: `${VID}/BigBuckBunny.mp4`, title: 'Big Buck Bunny', posterUrl: `${IMG}/BigBuckBunny.jpg`, genre: 'Animación', releaseYear: '2008', rating: 8.0, durationMinutes: 10 },
  { id: `${VID}/ElephantsDream.mp4`, title: 'Elephants Dream', posterUrl: `${IMG}/ElephantsDream.jpg`, genre: 'Animación', releaseYear: '2006', rating: 7.4, durationMinutes: 11 },
  { id: `${VID}/Sintel.mp4`, title: 'Sintel', posterUrl: `${IMG}/Sintel.jpg`, genre: 'Aventura', releaseYear: '2010', rating: 8.2, durationMinutes: 15 },
  { id: `${VID}/TearsOfSteel.mp4`, title: 'Tears of Steel', posterUrl: `${IMG}/TearsOfSteel.jpg`, genre: 'Ciencia Ficción', releaseYear: '2012', rating: 7.6, durationMinutes: 12 },
  { id: `${VID}/ForBiggerBlazes.mp4`, title: 'For Bigger Blazes', posterUrl: `${IMG}/ForBiggerBlazes.jpg`, genre: 'Acción', releaseYear: '2015', rating: 7.0, durationMinutes: 1 },
  { id: `${VID}/ForBiggerEscapes.mp4`, title: 'For Bigger Escapes', posterUrl: `${IMG}/ForBiggerEscapes.jpg`, genre: 'Acción', releaseYear: '2015', rating: 7.1, durationMinutes: 1 },
  { id: `${VID}/ForBiggerFun.mp4`, title: 'For Bigger Fun', posterUrl: `${IMG}/ForBiggerFun.jpg`, genre: 'Comedia', releaseYear: '2015', rating: 6.9, durationMinutes: 1 },
  { id: `${VID}/ForBiggerJoyrides.mp4`, title: 'For Bigger Joyrides', posterUrl: `${IMG}/ForBiggerJoyrides.jpg`, genre: 'Acción', releaseYear: '2015', rating: 7.2, durationMinutes: 1 },
];

export const demoChannels: Channel[] = [
  { id: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', name: 'Demo TV HD', groupTitle: 'General' },
  { id: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_ts/master.m3u8', name: 'Demo Noticias', groupTitle: 'Noticias' },
  { id: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8', name: 'Demo Cine', groupTitle: 'Cine' },
  { id: 'https://test-streams.mux.dev/test_001/stream.m3u8', name: 'Demo Deportes', groupTitle: 'Deportes' },
];

export const demoSeries: Series[] = [
  { id: 'demo-series-1', title: 'Serie Demo: Bigger', posterUrl: `${IMG}/ForBiggerMeltdowns.jpg`, genre: 'Acción', releaseYear: '2015', rating: 7.5, seasons: 1 },
  { id: 'demo-series-2', title: 'Serie Demo: Clásicos', posterUrl: `${IMG}/BigBuckBunny.jpg`, genre: 'Animación', releaseYear: '2010', rating: 8.0, seasons: 2 },
];

// Episodios demo locales (en demo no se llama a la API).
export const demoEpisodes: Record<string, SeriesEpisode[]> = {
  'demo-series-1': [
    { id: `${VID}/ForBiggerMeltdowns.mp4`, title: 'Meltdowns', season: 1, episode: 1, coverUrl: `${IMG}/ForBiggerMeltdowns.jpg`, durationSecs: 60 },
    { id: `${VID}/ForBiggerBlazes.mp4`, title: 'Blazes', season: 1, episode: 2, coverUrl: `${IMG}/ForBiggerBlazes.jpg`, durationSecs: 60 },
    { id: `${VID}/ForBiggerEscapes.mp4`, title: 'Escapes', season: 1, episode: 3, coverUrl: `${IMG}/ForBiggerEscapes.jpg`, durationSecs: 60 },
  ],
  'demo-series-2': [
    { id: `${VID}/BigBuckBunny.mp4`, title: 'Big Buck Bunny', season: 1, episode: 1, coverUrl: `${IMG}/BigBuckBunny.jpg`, durationSecs: 600 },
    { id: `${VID}/ElephantsDream.mp4`, title: 'Elephants Dream', season: 1, episode: 2, coverUrl: `${IMG}/ElephantsDream.jpg`, durationSecs: 660 },
    { id: `${VID}/Sintel.mp4`, title: 'Sintel', season: 2, episode: 1, coverUrl: `${IMG}/Sintel.jpg`, durationSecs: 900 },
  ],
};
