// Files in public/ keep working when the game is served from a subfolder,
// for example https://<user>.github.io/<repo>/.
export const asset = (path: string) => import.meta.env.BASE_URL + path;
