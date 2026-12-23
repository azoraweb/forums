// POST /api/upload  { data: "<base64>", contentType: "image/jpeg" }
// Any logged-in member who isn't banned. Stores one photo in Webflow Assets
// and returns its URL. The widget shrinks photos in the browser first.

const { gate } = require("../lib/features");
const { handler, HttpError, noStore } = require("../lib/http");
const { viewer, requireActive } = require("../lib/auth");
const { savePhoto } = require("../lib/photo");

module.exports = handler(async (req, res) => {
  await gate(req, "forums");
  if (req.method !== "POST") throw new HttpError(405, "Method not allowed");
  noStore(res);
  const v = await viewer(req);
  requireActive(v);
  return savePhoto(v, req.body, "forum");
});
