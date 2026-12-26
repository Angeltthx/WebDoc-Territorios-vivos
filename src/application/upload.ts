// Subir un archivo al servidor (que lo guarda en el almacén privado) con aviso de avance, de 0 a 1.

/** Reintentos si se corta la conexión (en el Pacífico la señal va y viene). */
const REINTENTOS = 2;

const enviar = (url: string, file: File, onProgress: (p: number) => void, headers: Record<string, string>) =>
  new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('content-type', file.type.split(';')[0] || 'application/octet-stream');
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
    xhr.onerror = () => reject(new TypeError('Se cortó la conexión. Intenta otra vez.'));
    xhr.onload = () => {
      let data: { pathname?: string; error?: string } = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* respuesta que no es del servidor */ }
      if (xhr.status === 200 && data.pathname) resolve(data.pathname);
      else reject(new Error(data.error ?? 'No se pudo subir el archivo.'));
    };
    xhr.send(file);
  });

/** Sube `file` por `endpoint` a la carpeta `ruta`; devuelve la ruta con la que quedó guardado. */
export async function upload(endpoint: string, ruta: string, file: File, onProgress: (p: number) => void, headers: Record<string, string> = {}) {
  for (let i = 0; ; i++) {
    try {
      return await enviar(`${endpoint}?ruta=${encodeURIComponent(ruta)}`, file, onProgress, headers);
    } catch (e) {
      if (!(e instanceof TypeError) || i >= REINTENTOS) throw e;
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
}
