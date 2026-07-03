import type { Channel, Movie, Series, SeriesEpisode } from '@/types/models';

// Fuentes de video públicas y verificadas (el bucket gtv-videos de Google quedó 403).
// MP4 directos (blender.org / test-videos.co.uk) + streams HLS de prueba.
const SRC = {
  bbb320: 'https://download.blender.org/peach/bigbuckbunny_movies/BigBuckBunny_320x180.mp4',
  bbb640: 'https://download.blender.org/peach/bigbuckbunny_movies/BigBuckBunny_640x360.m4v',
  sintel: 'https://download.blender.org/durian/trailer/sintel_trailer-720p.mp4',
  bbbShort: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4',
  sintelShort: 'https://test-videos.co.uk/vids/sintel/mp4/h264/360/Sintel_360_10s_1MB.mp4',
  jelly: 'https://test-videos.co.uk/vids/jellyfish/mp4/h264/360/Jellyfish_360_10s_1MB.mp4',
  hlsMux: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  hlsTos: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
} as const;

// El id de cada ítem se usa como clave (grid/favoritos/continuar viendo), por eso debe ser
// único. Reusamos las fuentes con un fragmento `#slug` que el navegador ignora al reproducir.
function src(url: string, slug: string): string {
  return `${url}#${slug}`;
}

// Póster generado por picsum (mismo método usado para las capturas de la tienda).
function poster(slug: string): string {
  return `https://picsum.photos/seed/cw-${slug}/400/600`;
}

export const demoMovies: Movie[] = [
  { id: src(SRC.bbb320, 'm-bbb'), title: 'Big Buck Bunny', posterUrl: poster('bbb'), genre: 'Animación', releaseYear: '2008', rating: 8.0, durationMinutes: 10 },
  { id: src(SRC.sintel, 'm-sintel'), title: 'Sintel', posterUrl: poster('sintel'), genre: 'Fantasía', releaseYear: '2010', rating: 8.2, durationMinutes: 15 },
  { id: src(SRC.hlsTos, 'm-tos'), title: 'Tears of Steel', posterUrl: poster('tears'), genre: 'Ciencia Ficción', releaseYear: '2012', rating: 7.6, durationMinutes: 12 },
  { id: src(SRC.jelly, 'm-jelly'), title: 'Jellyfish', posterUrl: poster('jelly'), genre: 'Documental', releaseYear: '2018', rating: 7.1, durationMinutes: 1 },
  { id: src(SRC.sintelShort, 'm-elephants'), title: 'Elephants Dream', posterUrl: poster('elephants'), genre: 'Animación', releaseYear: '2006', rating: 7.4, durationMinutes: 11 },
  { id: src(SRC.bbbShort, 'm-fun'), title: 'For Bigger Fun', posterUrl: poster('fun'), genre: 'Comedia', releaseYear: '2015', rating: 6.9, durationMinutes: 1 },
  { id: src(SRC.hlsMux, 'm-night'), title: 'Night Stream', posterUrl: poster('night'), genre: 'Acción', releaseYear: '2020', rating: 7.3, durationMinutes: 8 },
  { id: src(SRC.bbb640, 'm-bbbhd'), title: 'Big Buck Bunny (HD)', posterUrl: poster('bbbhd'), genre: 'Animación', releaseYear: '2008', rating: 8.0, durationMinutes: 10 },
];

export const demoChannels: Channel[] = [
  { id: SRC.hlsMux, name: 'Demo TV HD', groupTitle: 'General' },
  { id: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_ts/master.m3u8', name: 'Demo Noticias', groupTitle: 'Noticias' },
  { id: SRC.hlsTos, name: 'Demo Cine', groupTitle: 'Cine' },
  { id: 'https://test-streams.mux.dev/test_001/stream.m3u8', name: 'Demo Deportes', groupTitle: 'Deportes' },
];

export const demoSeries: Series[] = [
  { id: 'demo-series-1', title: 'Serie Demo: Aventuras', posterUrl: poster('serie1'), genre: 'Aventura', releaseYear: '2015', rating: 7.5, seasons: 1 },
  { id: 'demo-series-2', title: 'Serie Demo: Clásicos', posterUrl: poster('serie2'), genre: 'Animación', releaseYear: '2010', rating: 8.0, seasons: 2 },
];

export const demoEpisodes: Record<string, SeriesEpisode[]> = {
  'demo-series-1': [
    { id: src(SRC.sintel, 's1e1'), title: 'El comienzo', season: 1, episode: 1, coverUrl: poster('s1e1'), durationSecs: 52 },
    { id: src(SRC.jelly, 's1e2'), title: 'Las profundidades', season: 1, episode: 2, coverUrl: poster('s1e2'), durationSecs: 60 },
    { id: src(SRC.bbbShort, 's1e3'), title: 'La huida', season: 1, episode: 3, coverUrl: poster('s1e3'), durationSecs: 60 },
  ],
  'demo-series-2': [
    { id: src(SRC.bbb320, 's2e1'), title: 'Big Buck Bunny', season: 1, episode: 1, coverUrl: poster('s2e1'), durationSecs: 600 },
    { id: src(SRC.sintelShort, 's2e2'), title: 'Sintel', season: 1, episode: 2, coverUrl: poster('s2e2'), durationSecs: 52 },
    { id: src(SRC.hlsTos, 's2e3'), title: 'Tears of Steel', season: 2, episode: 1, coverUrl: poster('s2e3'), durationSecs: 720 },
  ],
};
