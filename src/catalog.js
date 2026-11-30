// Built-in open-film catalog retained from Hydra 0.2.0. Network validity is measured separately.
import { H_ARTWORK, H_EXTRA_FILMS } from './artwork.js';
const B = 'https://video.blender.org';
const W = 'https://upload.wikimedia.org/wikipedia/commons/';
const OPEN = [
 ['bbb','Big Buck Bunny','2008','Animación','Sacha Goedegebure','bf1f3fb5-b119-4f9f-9930-8e20e892b898',720,'Un conejo gigante se enfrenta a tres animales traviesos.',['Gran conejo']],
 ['sintel','Sintel','2010','Fantasía','Colin Levy','0eb052d0-fd51-43e6-aa33-ecdbf77a5d40',720,'Una joven busca a un dragón que perdió.'],
 ['tears','Tears of Steel','2012','Ciencia ficción','Ian Hubert','8533ea43-4271-4a57-9694-e9d0b35e1aa1',720,'Un grupo intenta salvar el mundo con tecnología y recuerdos.',['Lágrimas de acero']],
 ['spring','Spring','2019','Fantasía','Andy Goralczyk','3d95fb3d-c866-42c8-9db1-fe82f48ccb95',720,'Una pastora y su perro atraviesan un paisaje fantástico.',['Primavera']],
 ['sprite','Sprite Fright','2021','Terror / animación','Matthew Luhn, Hjalti Hjalmarsson','a69d68a5-a0e0-4a80-9d66-49f093c97aaf',720,'Una excursión al bosque toma un giro inesperado.'],
 ['wing','Wing It!','2023','Animación','Rik Schutte','bd0084a5-1d26-4816-ab5e-1bad9e2fb990',1080,'Una aventura animada de vuelo y amistad.']
].map(([id,title,year,genre,director,uuid,height,summary,aliases=[]])=>({id,ref:id,title,year,kind:'movie',genre,director,uuid,height,summary,aliases,source:'Blender',url:B+'/download/web-videos/'+uuid+'-'+height+'.mp4',mime:'video/mp4', ...H_ARTWORK[uuid]}));
for (const film of H_EXTRA_FILMS) {
 const art = H_ARTWORK[film.uuid];
 OPEN.push({ ...film, ...art, ref:film.id, kind:'movie', genre:'Animación', aliases:[], source:'Blender', mime:'video/mp4', url:art.files.slice().sort((a,b)=>Math.abs(a.height-720)-Math.abs(b.height-720))[0].url });
}
const SERIES={id:'caminandes',ref:'caminandes',title:'Caminandes',kind:'series',year:'2013',genre:'Animación',director:'Equipo Caminandes / Blender',summary:'Las aventuras de una llama en la Patagonia.',aliases:[],source:'Blender'};
SERIES.poster=H_ARTWORK['23f3ef79-15dc-44c5-aa45-cf92e78a4509'].poster;
SERIES.backdrop=H_ARTWORK['23f3ef79-15dc-44c5-aa45-cf92e78a4509'].backdrop;
const EPISODES=[
 {ref:'caminandes-1',season:1,number:1,title:'Llama Drama',availabilityNote:'Fuente pendiente de validación; puede no estar disponible.',url:W+'transcoded/d/d0/Caminandes-_Llama_Drama_-_Short_Movie.ogv/Caminandes-_Llama_Drama_-_Short_Movie.ogv.720p.vp9.webm',mime:'video/webm'},
 {ref:'caminandes-2',season:1,number:2,title:'Gran Dillama',uuid:'fb70d459-48d2-4db5-adba-813c84f9200a',height:720,url:B+'/download/web-videos/fb70d459-48d2-4db5-adba-813c84f9200a-720.mp4',mime:'video/mp4'},
 {ref:'caminandes-3',season:1,number:3,title:'Llamigos',uuid:'23f3ef79-15dc-44c5-aa45-cf92e78a4509',height:1080,url:B+'/download/web-videos/23f3ef79-15dc-44c5-aa45-cf92e78a4509-1080.mp4',mime:'video/mp4'}
];
for (const episode of EPISODES) if (episode.uuid) Object.assign(episode,H_ARTWORK[episode.uuid]);

export { B, W, OPEN, SERIES, EPISODES };
