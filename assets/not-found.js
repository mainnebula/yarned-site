// A mistyped or badly copied /get/ link (such as /Get/ or /get/`) still reaches the download page.
if (/^\/get(?![a-z0-9-])/i.test(location.pathname) && location.pathname !== "/get/") {
  location.replace("/get/" + location.search);
}
