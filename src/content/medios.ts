// De dónde salen los videos y audios. En la página publicada, directo del almacenamiento de Cloudflare (R2, con su propia
// dirección): así no gastan las llamadas diarias del servidor. En local, de public/media. Las imágenes van con la página.
const DIRECCION = import.meta.env.PROD ? 'https://videos.territoriosvivos.com.co' : '/media';

/** La dirección de un video o audio, a partir de su ruta (`/media/…`). */
export const medio = (ruta: string) => DIRECCION + ruta.slice('/media'.length);
