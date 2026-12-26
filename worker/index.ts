// Used only by the copy of the site on Cloudflare.
// Some networks in Bangladesh cannot reach every Vercel address, so Cloudflare
// serves the pages and passes each /api request on to the Express API on Vercel.
const API = 'https://threadflow-five.vercel.app';

export default {
  fetch(request: Request): Promise<Response> {
    const { pathname, search } = new URL(request.url);
    return fetch(new Request(API + pathname + search, request));
  },
};
