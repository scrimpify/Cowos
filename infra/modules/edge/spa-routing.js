// CloudFront viewer-request function (cloudfront-js-2.0): sends a path without a file
// extension to its single-page app's index.html, so deep links such as /admin/bookings work.
var APPS = ["/admin/", "/book/", "/ops/"];

function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var last = uri.substring(uri.lastIndexOf("/") + 1);
  if (last.indexOf(".") !== -1) {
    return request;
  }
  for (var i = 0; i < APPS.length; i++) {
    var app = APPS[i];
    if (uri === app.slice(0, -1) || uri.indexOf(app) === 0) {
      request.uri = app + "index.html";
      return request;
    }
  }
  request.uri = "/index.html";
  return request;
}
