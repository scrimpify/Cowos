// CloudFront viewer-request function (cloudfront-js-2.0) for /api/*: X-Cowos-Host is the
// hostname the viewer used. Setting it here replaces anything the client sent, so a client
// cannot choose its tenant (08 §6).
function handler(event) {
  var request = event.request;
  request.headers["x-cowos-host"] = { value: request.headers.host.value };
  return request;
}
