# The four buckets of 08 §10. All private; CloudFront reads apps (and later sites and media)
# through Origin Access Control.

variable "name" { type = string }

locals {
  buckets = ["apps", "sites", "media", "docs"]
}

resource "aws_s3_bucket" "this" {
  for_each = toset(local.buckets)
  bucket   = "${var.name}-${each.key}"
}

resource "aws_s3_bucket_public_access_block" "this" {
  for_each                = aws_s3_bucket.this
  bucket                  = each.value.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "this" {
  for_each = aws_s3_bucket.this
  bucket   = each.value.id
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "this" {
  for_each = aws_s3_bucket.this
  bucket   = each.value.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "docs" {
  bucket = aws_s3_bucket.this["docs"].id
  versioning_configuration {
    status = "Enabled"
  }
}

output "bucket_ids" { value = { for k, b in aws_s3_bucket.this : k => b.id } }
output "bucket_arns" { value = { for k, b in aws_s3_bucket.this : k => b.arn } }
output "bucket_regional_domain_names" { value = { for k, b in aws_s3_bucket.this : k => b.bucket_regional_domain_name } }
