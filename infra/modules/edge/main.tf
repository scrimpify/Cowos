# The platform distribution for one environment: the app bundles from S3 and /api/* to the
# ALB (08 §2, CF2). In staging every app shares one host and lives under its own path:
#   /        marketing          (bucket prefix: root)
#   /admin/  tenant-admin       (bucket prefix: admin/)
#   /book/   booking-app        (bucket prefix: book/)
#   /ops/    super-admin        (bucket prefix: ops/)
#   /api/*   Cowos API on the app server
# Production splits these across cowos.in, app.cowos.in, ops.cowos.in and the tenant
# distribution once the domains exist (D4) and the custom-domain spike decides the tenant
# edge (D15); neither is built here.

variable "name" { type = string }
variable "apps_bucket_id" { type = string }
variable "apps_bucket_arn" { type = string }
variable "apps_bucket_regional_domain_name" { type = string }
variable "alb_dns_name" { type = string }
variable "origin_secret" {
  type      = string
  sensitive = true
}

data "aws_cloudfront_cache_policy" "optimized" {
  name = "Managed-CachingOptimized"
}

data "aws_cloudfront_cache_policy" "disabled" {
  name = "Managed-CachingDisabled"
}

data "aws_cloudfront_origin_request_policy" "all_viewer_except_host" {
  name = "Managed-AllViewerExceptHostHeader"
}

resource "aws_cloudfront_origin_access_control" "apps" {
  name                              = "${var.name}-apps"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# Single-page apps: a path without a file extension gets its app's index.html.
resource "aws_cloudfront_function" "spa_routing" {
  name    = "${var.name}-spa-routing"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = file("${path.module}/spa-routing.js")
}

resource "aws_cloudfront_function" "api_host" {
  name    = "${var.name}-api-host"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = file("${path.module}/api-host.js")
}

resource "aws_cloudfront_distribution" "this" {
  enabled             = true
  comment             = "${var.name} platform apps"
  default_root_object = "index.html"
  price_class         = "PriceClass_200"
  http_version        = "http2and3"
  is_ipv6_enabled     = true

  origin {
    origin_id                = "apps"
    domain_name              = var.apps_bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.apps.id
  }

  origin {
    origin_id   = "api"
    domain_name = var.alb_dns_name
    custom_header {
      name  = "X-Cowos-Origin-Secret"
      value = var.origin_secret
    }
    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "http-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  default_cache_behavior {
    target_origin_id       = "apps"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    cache_policy_id        = data.aws_cloudfront_cache_policy.optimized.id
    compress               = true
    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.spa_routing.arn
    }
  }

  ordered_cache_behavior {
    path_pattern             = "/api/*"
    target_origin_id         = "api"
    viewer_protocol_policy   = "https-only"
    allowed_methods          = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods           = ["GET", "HEAD"]
    cache_policy_id          = data.aws_cloudfront_cache_policy.disabled.id
    origin_request_policy_id = data.aws_cloudfront_origin_request_policy.all_viewer_except_host.id
    compress                 = true
    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.api_host.arn
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }
}

data "aws_iam_policy_document" "apps_bucket" {
  statement {
    sid       = "CloudFrontReadsAppBundles"
    actions   = ["s3:GetObject"]
    resources = ["${var.apps_bucket_arn}/*"]
    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.this.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "apps" {
  bucket = var.apps_bucket_id
  policy = data.aws_iam_policy_document.apps_bucket.json
}

output "distribution_id" { value = aws_cloudfront_distribution.this.id }
output "domain_name" { value = aws_cloudfront_distribution.this.domain_name }
